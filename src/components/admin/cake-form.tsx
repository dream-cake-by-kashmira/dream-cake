'use client';

import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { SafeCakeImage } from '@/components/storefront/safe-cake-image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  createAdminProduct,
  type ProductPayload,
  updateAdminProduct,
  uploadCakeImage,
} from '@/lib/api';
import {
  BAKERY_OPTIONS_CHANGE_EVENT,
  type BakeryOptionLibrary,
  ITEM_TYPE_PRESETS,
  readBakeryOptionLibrary,
  writeBakeryOptionLibrary,
} from '@/lib/bakery-options';
import {
  prepareFileForBackendUpload,
  processDeviceImageForLocalStorage,
  validateDeviceImageFile,
} from '@/lib/image-upload';
import type {
  CakeFlavorOption,
  CakeItemType,
  CakeProduct,
  CakeToppingOption,
  CakeVariantOption,
} from '@/lib/types';
import { adjustVariantPricesFromStartingPrice, getStartingPrice } from '@/lib/pricing';
import { cn } from '@/lib/utils';

const CATEGORY_PRESETS = [
  'Birthday Cakes',
  'Engagement & Anniversary',
  'Floral Cakes',
  'Bento & Mini Cakes',
  'Cupcakes',
  'Pastries',
  'Signature Cakes',
  'Eggless Specials',
];

const cakeFormSchema = z.object({
  name: z.string().trim().min(2, 'Item name must be at least 2 characters').max(140),
  price: z.number({ message: 'Please enter a valid price' }).min(0, 'Price must be 0 or greater'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(4000),
  category: z.string().trim().min(1, 'Category is required').max(80),
  itemType: z.enum(['cake', 'cupcake', 'pastry', 'bento', 'other']),
  isAvailable: z.boolean(),
  isFeatured: z.boolean(),
  allowsCustomName: z.boolean(),
});

type CakeFormValues = z.infer<typeof cakeFormSchema>;

interface CakeFormProps {
  tokenProvider: () => Promise<string | null>;
  initialProduct?: CakeProduct | null;
  cloudinaryEnabled?: boolean;
  onSuccess: (product: CakeProduct) => void;
  onCancel?: () => void;
}

export function CakeForm({
  tokenProvider,
  initialProduct = null,
  cloudinaryEnabled = false,
  onSuccess,
  onCancel,
}: CakeFormProps) {
  const isEditing = Boolean(initialProduct);
  const initialStartingPrice = initialProduct ? getStartingPrice(initialProduct) : 550;

  const [library, setLibrary] = useState<BakeryOptionLibrary>(() => readBakeryOptionLibrary());
  const [priceBaseline, setPriceBaseline] = useState(initialStartingPrice);

  const [imageUrl, setImageUrl] = useState(initialProduct?.imageUrl || '');
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState(
    initialProduct?.cloudinaryPublicId || ''
  );
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [variants, setVariants] = useState<CakeVariantOption[]>(
    initialProduct?.variants?.length
      ? initialProduct.variants
      : ITEM_TYPE_PRESETS.cake.variants
  );
  const [flavors, setFlavors] = useState<CakeFlavorOption[]>(
    initialProduct?.flavors?.length
      ? initialProduct.flavors
      : ITEM_TYPE_PRESETS.cake.flavors
  );
  const [toppings, setToppings] = useState<CakeToppingOption[]>(
    initialProduct?.toppings?.length
      ? initialProduct.toppings
      : ITEM_TYPE_PRESETS.cake.toppings
  );

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<CakeFormValues>({
    resolver: zodResolver(cakeFormSchema),
    defaultValues: {
      name: initialProduct?.name || '',
      price: initialStartingPrice,
      description: initialProduct?.description || initialProduct?.shortDescription || '',
      category: initialProduct?.category || 'Birthday Cakes',
      itemType: initialProduct?.itemType || 'cake',
      isAvailable: initialProduct?.isAvailable ?? true,
      isFeatured: initialProduct?.isFeatured ?? false,
      allowsCustomName: initialProduct?.allowsCustomName ?? true,
    },
  });

  useEffect(() => {
    const syncLibrary = () => setLibrary(readBakeryOptionLibrary());
    const timer = window.setTimeout(syncLibrary, 0);
    window.addEventListener(BAKERY_OPTIONS_CHANGE_EVENT, syncLibrary);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(BAKERY_OPTIONS_CHANGE_EVENT, syncLibrary);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (localPreviewUrl && localPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const currentCategory = useWatch({ control, name: 'category' });
  const currentItemType = useWatch({ control, name: 'itemType' });
  const isAvailable = useWatch({ control, name: 'isAvailable' });
  const isFeatured = useWatch({ control, name: 'isFeatured' });
  const allowsCustomName = useWatch({ control, name: 'allowsCustomName' });

  const applyItemTypePreset = (nextType: CakeItemType) => {
    const preset = ITEM_TYPE_PRESETS[nextType];
    setValue('itemType', nextType, { shouldValidate: true });
    setValue('category', preset.defaultCategory, { shouldValidate: true });
    const presetStartingPrice = preset.variants.length
      ? Math.min(...preset.variants.map((variant) => variant.price))
      : 550;
    setValue('price', presetStartingPrice, { shouldValidate: true });
    setPriceBaseline(presetStartingPrice);
    setVariants(preset.variants.map((v) => ({ ...v })));
    setFlavors(preset.flavors.map((f) => ({ ...f })));
    setToppings(preset.toppings.map((t) => ({ ...t })));
    toast.success(`Applied ${preset.label} sizes, flavours, and toppings.`);
  };

  const toggleVariantFromLibrary = (opt: CakeVariantOption) => {
    const exists = variants.some((v) => v.label.toLowerCase() === opt.label.toLowerCase());
    if (exists) {
      setVariants((prev) => prev.filter((v) => v.label.toLowerCase() !== opt.label.toLowerCase()));
    } else {
      setVariants((prev) => [...prev, { ...opt }]);
    }
  };

  const toggleFlavorFromLibrary = (opt: CakeFlavorOption) => {
    const exists = flavors.some((f) => f.name.toLowerCase() === opt.name.toLowerCase());
    if (exists) {
      setFlavors((prev) => prev.filter((f) => f.name.toLowerCase() !== opt.name.toLowerCase()));
    } else {
      setFlavors((prev) => [...prev, { ...opt }]);
    }
  };

  const toggleToppingFromLibrary = (opt: CakeToppingOption) => {
    const exists = toppings.some((t) => t.name.toLowerCase() === opt.name.toLowerCase());
    if (exists) {
      setToppings((prev) => prev.filter((t) => t.name.toLowerCase() !== opt.name.toLowerCase()));
    } else {
      setToppings((prev) => [...prev, { ...opt }]);
    }
  };

  const saveVariantToLibrary = (variant: CakeVariantOption) => {
    const label = variant.label.trim();
    if (!label) return;
    if (library.variants.some((v) => v.label.toLowerCase() === label.toLowerCase())) {
      toast.info(`"${label}" is already in your option library.`);
      return;
    }
    const next = {
      ...library,
      variants: [...library.variants, { label, price: Math.max(0, Math.round(variant.price)) }],
    };
    writeBakeryOptionLibrary(next);
    setLibrary(next);
    toast.success(`Saved "${label}" to your Weights & Pack Sizes list.`);
  };

  const saveFlavorToLibrary = (flavor: CakeFlavorOption) => {
    const name = flavor.name.trim();
    if (!name) return;
    if (library.flavors.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      toast.info(`"${name}" is already in your flavour library.`);
      return;
    }
    const next = {
      ...library,
      flavors: [...library.flavors, { name, priceDelta: Math.round(flavor.priceDelta) }],
    };
    writeBakeryOptionLibrary(next);
    setLibrary(next);
    toast.success(`Saved "${name}" to your Flavours list.`);
  };

  const saveToppingToLibrary = (topping: CakeToppingOption) => {
    const name = topping.name.trim();
    if (!name) return;
    if (library.toppings.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      toast.info(`"${name}" is already in your toppings library.`);
      return;
    }
    const next = {
      ...library,
      toppings: [...library.toppings, { name, price: Math.max(0, Math.round(topping.price)) }],
    };
    writeBakeryOptionLibrary(next);
    setLibrary(next);
    toast.success(`Saved "${name}" to your Toppings list.`);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = event.target;
    const file = inputEl.files?.[0];
    if (!file) return;

    setImageError(null);
    const validation = validateDeviceImageFile(file);
    if (!validation.valid) {
      setImageError(validation.error || 'Please choose a valid image file from your device.');
      inputEl.value = '';
      return;
    }

    if (localPreviewUrl && localPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(localPreviewUrl);
    }

    const preview = URL.createObjectURL(file);
    setLocalPreviewUrl(preview);
    setSelectedImageFile(file);
    setUploadedFilename(file.name);
    setUploadProgress(0);
    inputEl.value = '';
  };

  const onSubmit = async (values: CakeFormValues) => {
    const cleanImageUrl = imageUrl.trim();
    if (!selectedImageFile && !cleanImageUrl) {
      setImageError('Please upload a photograph from your device.');
      return;
    }

    const fallbackKey =
      values.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'custom';

    const sanitizedVariants = variants
      .map((v) => ({
        label: v.label.trim(),
        price: Number.isFinite(Number(v.price)) ? Math.max(0, Math.round(Number(v.price))) : 0,
      }))
      .filter((v) => v.label.length > 0);

    const sanitizedFlavors = flavors
      .map((f) => ({
        name: f.name.trim(),
        priceDelta: Number.isFinite(Number(f.priceDelta)) ? Math.round(Number(f.priceDelta)) : 0,
      }))
      .filter((f) => f.name.length > 0);

    const sanitizedToppings = toppings
      .map((t) => ({
        name: t.name.trim(),
        price: Number.isFinite(Number(t.price)) ? Math.max(0, Math.round(Number(t.price))) : 0,
      }))
      .filter((t) => t.name.length > 0);

    const requestedStartingPrice = Math.max(0, Math.round(values.price));
    const pricedVariants = adjustVariantPricesFromStartingPrice(
      sanitizedVariants,
      priceBaseline,
      requestedStartingPrice
    );
    const startingPrice =
      pricedVariants.length > 0
        ? Math.min(...pricedVariants.map((variant) => variant.price))
        : requestedStartingPrice;

    setIsSubmitting(true);
    try {
      const token = await tokenProvider();
      if (!token) {
        throw new Error('Your admin session expired. Please sign in again.');
      }

      let savedImageUrl = cleanImageUrl;
      let savedCloudinaryPublicId = cloudinaryPublicId.trim();

      if (selectedImageFile) {
        setIsUploading(true);
        setUploadProgress(1);

        if (cloudinaryEnabled) {
          const preparedFile = await prepareFileForBackendUpload(selectedImageFile);
          const uploaded = await uploadCakeImage(token, preparedFile, (pct) => {
            setUploadProgress(pct);
          });
          savedImageUrl = uploaded.imageUrl;
          savedCloudinaryPublicId = uploaded.cloudinaryPublicId;
        } else {
          const processed = await processDeviceImageForLocalStorage(
            selectedImageFile,
            (pct) => setUploadProgress(pct)
          );
          savedImageUrl = processed.dataUrl;
          savedCloudinaryPublicId = processed.publicId;
        }

        setImageUrl(savedImageUrl);
        setCloudinaryPublicId(savedCloudinaryPublicId);
        setSelectedImageFile(null);
        setLocalPreviewUrl(null);
        setUploadedFilename(null);
      }

      if (!savedCloudinaryPublicId) {
        savedCloudinaryPublicId = savedImageUrl.startsWith('data:')
          ? `device/${fallbackKey}`
          : `external/${fallbackKey}`;
      }

      const payload: ProductPayload = {
        ...values,
        shortDescription: values.description.slice(0, 260),
        price: startingPrice,
        imageUrl: savedImageUrl,
        cloudinaryPublicId: savedCloudinaryPublicId,
        variants: pricedVariants,
        flavors: sanitizedFlavors,
        toppings: sanitizedToppings,
      };

      const saved =
        isEditing && initialProduct
          ? await updateAdminProduct(token, initialProduct._id, payload)
          : await createAdminProduct(token, payload);

      toast.success(
        isEditing ? 'Item updated successfully.' : 'New item added to your collection.'
      );
      if (!isEditing) {
        reset({
          name: '',
          price: 550,
          description: '',
          category: 'Birthday Cakes',
          itemType: 'cake',
          isAvailable: true,
          isFeatured: false,
          allowsCustomName: true,
        });
        setPriceBaseline(550);
        setVariants(ITEM_TYPE_PRESETS.cake.variants);
        setFlavors(ITEM_TYPE_PRESETS.cake.flavors);
        setToppings(ITEM_TYPE_PRESETS.cake.toppings);
        setImageUrl('');
        setCloudinaryPublicId('');
        setSelectedImageFile(null);
        setLocalPreviewUrl(null);
        setUploadedFilename(null);
        setUploadProgress(0);
      }
      onSuccess(saved);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save item.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  const previewSource = localPreviewUrl || imageUrl;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="min-w-0 space-y-6">
      {/* Item Type Preset Switcher */}
      <div className="min-w-0 rounded-xl border border-[#ebd2ce] bg-[#fcf6f5] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Item Type Preset (Cakes, Cupcakes, Pastries &amp; More)
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Select a type to load matching pack sizes/weights, or pick individually below.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(ITEM_TYPE_PRESETS) as CakeItemType[]).map((typeKey) => {
              const active = currentItemType === typeKey;
              return (
                <button
                  key={typeKey}
                  type="button"
                  onClick={() => applyItemTypePreset(typeKey)}
                  className={cn(
                    'h-8 rounded-lg border px-3 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground/80 hover:bg-secondary'
                  )}
                >
                  {ITEM_TYPE_PRESETS[typeKey].label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Two-Column Details + Photograph Grid */}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Fields Card */}
        <div className="min-w-0 space-y-5 rounded-2xl border border-border bg-background/70 p-4 sm:p-6 lg:col-span-7">
          <div className="border-b border-border/70 pb-3">
            <h3 className="font-serif text-lg font-semibold text-foreground">Item Details</h3>
            <p className="text-xs text-muted-foreground">
              Name, category, base price, description, and storefront visibility.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cake-name">Item Name *</Label>
            <Input
              id="cake-name"
              placeholder="e.g., Pink Rosette Birthday Cake or Chocolate Truffle Cupcakes"
              {...register('name')}
              className="h-11 bg-card"
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cake-price">Base / Starting Price (₹) *</Label>
              <Input
                id="cake-price"
                type="number"
                min={0}
                step="1"
                placeholder="550"
                {...register('price', { valueAsNumber: true })}
                className="h-11 bg-card tabular-nums"
              />
              <p className="text-[11px] text-muted-foreground">
                Changing this shifts every size/pack price by the same amount.
              </p>
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cake-category">Category</Label>
              <Select
                value={currentCategory}
                onValueChange={(val) => {
                  if (val) setValue('category', val, { shouldValidate: true });
                }}
              >
                <SelectTrigger id="cake-category" className="h-11 w-full bg-card">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_PRESETS.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs text-destructive">{errors.category.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cake-description">Description *</Label>
            <Textarea
              id="cake-description"
              rows={5}
              placeholder="Describe the cake, flavours, serving details, and pickup notes..."
              {...register('description')}
              className="bg-card"
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
            <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start">
              <div>
                <Label htmlFor="cake-available" className="text-xs font-semibold">
                  Available
                </Label>
                <p className="text-[11px] text-muted-foreground">Shown on storefront</p>
              </div>
              <Switch
                id="cake-available"
                checked={isAvailable}
                onCheckedChange={(checked) => setValue('isAvailable', Boolean(checked))}
              />
            </div>

            <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start">
              <div>
                <Label htmlFor="cake-featured" className="text-xs font-semibold">
                  Top Item
                </Label>
                <p className="text-[11px] text-muted-foreground">Shown in Top Cakes</p>
              </div>
              <Switch
                id="cake-featured"
                checked={isFeatured}
                onCheckedChange={(checked) => setValue('isFeatured', Boolean(checked))}
              />
            </div>

            <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start">
              <div>
                <Label htmlFor="cake-custom-name" className="text-xs font-semibold">
                  Custom Name
                </Label>
                <p className="text-[11px] text-muted-foreground">Allow text / card note</p>
              </div>
              <Switch
                id="cake-custom-name"
                checked={allowsCustomName}
                onCheckedChange={(checked) => setValue('allowsCustomName', Boolean(checked))}
              />
            </div>
          </div>
        </div>

        {/* Photograph Column */}
        <div className="min-w-0 space-y-4 rounded-2xl border border-border bg-background/70 p-4 sm:p-6 lg:col-span-5">
          <div className="border-b border-border/70 pb-3">
            <h3 className="font-serif text-lg font-semibold text-foreground">
              Item Photograph *
            </h3>
            <p className="text-xs text-muted-foreground">
              Upload a photo directly from your phone or computer.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-dashed border-[#d8b4bc] bg-card p-3.5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-secondary">
              {previewSource ? (
                <SafeCakeImage
                  src={previewSource}
                  alt="Selected item preview"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                  <ImagePlus className="h-8 w-8 text-[#9e7339]" strokeWidth={1.5} />
                  <span className="text-xs font-medium">
                    Choose a photo from your device (JPG, PNG, WebP)
                  </span>
                </div>
              )}
            </div>

            {isUploading && (
              <div className="mt-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-foreground">
                  <span>
                    {cloudinaryEnabled
                      ? 'Uploading to Cloudinary...'
                      : 'Optimizing photo from device...'}
                  </span>
                  <span className="tabular-nums">{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full bg-primary transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="mt-3.5">
              <label
                htmlFor="cake-device-image-input"
                className={cn(
                  'inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-primary/30 bg-[#fcf6f5] px-4 text-xs font-semibold text-foreground transition-colors hover:bg-secondary',
                  isUploading && 'pointer-events-none opacity-60'
                )}
              >
                <Upload className="h-4 w-4 text-[#9e7339]" />
                {isUploading
                  ? 'Processing Photo...'
                  : previewSource
                    ? 'Upload New Photo from Device'
                    : 'Upload Photo from Device'}
              </label>
              <input
                id="cake-device-image-input"
                data-testid="cake-device-image-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="sr-only"
              />
            </div>

            {uploadedFilename && !isUploading && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#5b6f4e]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  Selected from device: {uploadedFilename} · Uploads when you save
                </span>
              </p>
            )}

            {imageError && <p className="mt-2.5 text-xs font-medium text-destructive">{imageError}</p>}
          </div>
        </div>
      </div>

      {/* Dynamic Customization Editors with Master Option Library Quick-Pick */}
      <div className="grid min-w-0 grid-cols-1 gap-5 border-t border-border pt-6 md:grid-cols-2">
        {/* Variants */}
        <section className="min-w-0 rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Weight / Pack Sizes
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Toggle presets or add custom size &amp; price rows
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setVariants((prev) => [...prev, { label: '', price: 0 }])}
              className="h-8 shrink-0 bg-card px-3 text-xs"
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add Row
            </Button>
          </div>

          {library.variants.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5 border-b border-border/70 pb-3.5">
              {library.variants.map((opt) => {
                const selected = variants.some(
                  (v) => v.label.toLowerCase() === opt.label.toLowerCase()
                );
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => toggleVariantFromLibrary(opt)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground/80 hover:bg-secondary'
                    )}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-3.5 space-y-2.5">
            {variants.map((variant, idx) => {
              const inLibrary = library.variants.some(
                (v) => v.label.toLowerCase() === variant.label.trim().toLowerCase()
              );
              return (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={variant.label}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, label: e.target.value } : item
                        )
                      )
                    }
                    placeholder="e.g., 1 kg or Box of 6"
                    aria-label={`Variant ${idx + 1} label`}
                    className="h-9 flex-1 bg-card text-xs"
                  />
                  <Input
                    type="number"
                    min={0}
                    value={variant.price}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, price: Number(e.target.value) || 0 } : item
                        )
                      )
                    }
                    placeholder="₹"
                    aria-label={`Variant ${idx + 1} price`}
                    className="h-9 w-24 bg-card text-xs tabular-nums"
                  />
                  {!inLibrary && variant.label.trim() && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title="Save to master list"
                      aria-label={`Save ${variant.label} to master list`}
                      onClick={() => saveVariantToLibrary(variant)}
                      className="h-9 w-8 shrink-0 text-[#9e7339] hover:text-foreground"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove variant ${idx + 1}`}
                    onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                    className="h-9 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Flavors */}
        <section className="rounded-2xl border border-border bg-background/70 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Flavours for This Item</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Pick available flavours &amp; optional extra price (+₹)
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFlavors((prev) => [...prev, { name: '', priceDelta: 0 }])}
              className="h-8 shrink-0 bg-card px-3 text-xs"
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add Row
            </Button>
          </div>

          {library.flavors.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5 border-b border-border/70 pb-3.5">
              {library.flavors.map((opt) => {
                const selected = flavors.some(
                  (f) => f.name.toLowerCase() === opt.name.toLowerCase()
                );
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => toggleFlavorFromLibrary(opt)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground/80 hover:bg-secondary'
                    )}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    <span>{opt.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-3.5 space-y-2.5">
            {flavors.map((flavor, idx) => {
              const inLibrary = library.flavors.some(
                (f) => f.name.toLowerCase() === flavor.name.trim().toLowerCase()
              );
              return (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={flavor.name}
                    onChange={(e) =>
                      setFlavors((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    placeholder="e.g., Chocolate Truffle"
                    aria-label={`Flavour ${idx + 1} name`}
                    className="h-9 flex-1 bg-card text-xs"
                  />
                  <Input
                    type="number"
                    value={flavor.priceDelta}
                    onChange={(e) =>
                      setFlavors((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, priceDelta: Number(e.target.value) || 0 }
                            : item
                        )
                      )
                    }
                    placeholder="+₹"
                    aria-label={`Flavour ${idx + 1} extra price`}
                    className="h-9 w-24 bg-card text-xs tabular-nums"
                  />
                  {!inLibrary && flavor.name.trim() && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title="Save to master list"
                      aria-label={`Save ${flavor.name} to master list`}
                      onClick={() => saveFlavorToLibrary(flavor)}
                      className="h-9 w-8 shrink-0 text-[#9e7339] hover:text-foreground"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove flavour ${idx + 1}`}
                    onClick={() => setFlavors((prev) => prev.filter((_, i) => i !== idx))}
                    className="h-9 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Toppings */}
        <section className="rounded-2xl border border-border bg-background/70 p-5 md:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Toppings &amp; Add-ons</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Pick optional toppings &amp; set each add-on price (₹)
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setToppings((prev) => [...prev, { name: '', price: 0 }])}
              className="h-8 shrink-0 bg-card px-3 text-xs"
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add Row
            </Button>
          </div>

          {library.toppings.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5 border-b border-border/70 pb-3.5">
              {library.toppings.map((opt) => {
                const selected = toppings.some(
                  (t) => t.name.toLowerCase() === opt.name.toLowerCase()
                );
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => toggleToppingFromLibrary(opt)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground/80 hover:bg-secondary'
                    )}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    <span>{opt.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-3.5 grid gap-2.5 md:grid-cols-2">
            {toppings.map((topping, idx) => {
              const inLibrary = library.toppings.some(
                (t) => t.name.toLowerCase() === topping.name.trim().toLowerCase()
              );
              return (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={topping.name}
                    onChange={(e) =>
                      setToppings((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    placeholder="e.g., Choco Chips"
                    aria-label={`Topping ${idx + 1} name`}
                    className="h-9 flex-1 bg-card text-xs"
                  />
                  <Input
                    type="number"
                    min={0}
                    value={topping.price}
                    onChange={(e) =>
                      setToppings((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, price: Number(e.target.value) || 0 } : item
                        )
                      )
                    }
                    placeholder="₹"
                    aria-label={`Topping ${idx + 1} price`}
                    className="h-9 w-24 bg-card text-xs tabular-nums"
                  />
                  {!inLibrary && topping.name.trim() && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title="Save to master list"
                      aria-label={`Save ${topping.name} to master list`}
                      onClick={() => saveToppingToLibrary(topping)}
                      className="h-9 w-8 shrink-0 text-[#9e7339] hover:text-foreground"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove topping ${idx + 1}`}
                    onClick={() => setToppings((prev) => prev.filter((_, i) => i !== idx))}
                    className="h-9 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting || isUploading}
            className="h-11 px-5"
          >
            Cancel
          </Button>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="h-11 bg-primary px-6 text-primary-foreground hover:bg-primary/90"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? 'Save Changes' : 'Create Item'}
        </Button>
      </div>
    </form>
  );
}
