'use client';

import { useEffect, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  BAKERY_OPTIONS_CHANGE_EVENT,
  type BakeryOptionLibrary,
  readBakeryOptionLibrary,
  resetBakeryOptionLibrary,
  writeBakeryOptionLibrary,
} from '@/lib/bakery-options';

export function OptionLibraryManager() {
  const [library, setLibrary] = useState<BakeryOptionLibrary>(() => readBakeryOptionLibrary());
  const [resetOpen, setResetOpen] = useState(false);

  const [newVariantLabel, setNewVariantLabel] = useState('');
  const [newVariantPrice, setNewVariantPrice] = useState('550');

  const [newFlavorName, setNewFlavorName] = useState('');
  const [newFlavorDelta, setNewFlavorDelta] = useState('0');

  const [newToppingName, setNewToppingName] = useState('');
  const [newToppingPrice, setNewToppingPrice] = useState('50');

  useEffect(() => {
    const sync = () => setLibrary(readBakeryOptionLibrary());
    const timer = window.setTimeout(sync, 0);
    window.addEventListener(BAKERY_OPTIONS_CHANGE_EVENT, sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(BAKERY_OPTIONS_CHANGE_EVENT, sync);
    };
  }, []);

  const persistLibrary = (next: BakeryOptionLibrary) => {
    setLibrary(next);
    writeBakeryOptionLibrary(next);
  };

  const handleAddVariant = () => {
    const label = newVariantLabel.trim();
    if (!label) return;
    if (library.variants.some((v) => v.label.toLowerCase() === label.toLowerCase())) {
      toast.error('That weight or pack size already exists in your list.');
      return;
    }
    const price = Math.max(0, Math.round(Number(newVariantPrice) || 0));
    persistLibrary({
      ...library,
      variants: [...library.variants, { label, price }],
    });
    setNewVariantLabel('');
    setNewVariantPrice('550');
    toast.success(`Added "${label}" to Weights & Pack Sizes.`);
  };

  const handleAddFlavor = () => {
    const name = newFlavorName.trim();
    if (!name) return;
    if (library.flavors.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      toast.error('That flavour already exists in your list.');
      return;
    }
    const priceDelta = Math.round(Number(newFlavorDelta) || 0);
    persistLibrary({
      ...library,
      flavors: [...library.flavors, { name, priceDelta }],
    });
    setNewFlavorName('');
    setNewFlavorDelta('0');
    toast.success(`Added "${name}" to Flavours.`);
  };

  const handleAddTopping = () => {
    const name = newToppingName.trim();
    if (!name) return;
    if (library.toppings.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      toast.error('That topping already exists in your list.');
      return;
    }
    const price = Math.max(0, Math.round(Number(newToppingPrice) || 0));
    persistLibrary({
      ...library,
      toppings: [...library.toppings, { name, price }],
    });
    setNewToppingName('');
    setNewToppingPrice('50');
    toast.success(`Added "${name}" to Toppings & Add-ons.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            Bakery Option Lists
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Customize your master lists of weights/pack sizes (cakes, cupcakes, pastries), flavours, and toppings. Pick from these lists anytime while adding or editing an item.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setResetOpen(true)}
          className="h-9 border-border bg-background text-xs"
        >
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Reset Option Lists
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Weights & Pack Sizes */}
        <section className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs">
          <h3 className="font-serif text-xl font-semibold text-foreground">
            Weights &amp; Pack Sizes
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            e.g., 0.5 kg, 1 kg, Box of 6 Cupcakes, Single Pastry
          </p>

          <div className="mt-4 flex gap-2">
            <Input
              value={newVariantLabel}
              onChange={(e) => setNewVariantLabel(e.target.value)}
              placeholder="e.g., Box of 8 Cupcakes"
              aria-label="New weight or pack label"
              className="h-9 flex-1 bg-background text-xs"
            />
            <Input
              type="number"
              min={0}
              value={newVariantPrice}
              onChange={(e) => setNewVariantPrice(e.target.value)}
              placeholder="₹"
              aria-label="New weight default price"
              className="h-9 w-20 bg-background text-xs tabular-nums"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleAddVariant}
              aria-label="Add weight or pack option"
              className="h-9 bg-primary px-3 text-xs text-primary-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div data-lenis-prevent className="mt-4 max-h-96 space-y-2 overflow-y-auto overscroll-contain pr-1">
            {library.variants.map((variant, idx) => (
              <div key={`${variant.label}-${idx}`} className="flex items-center gap-2">
                <Input
                  value={variant.label}
                  onChange={(e) => {
                    const next = [...library.variants];
                    next[idx] = { ...variant, label: e.target.value };
                    persistLibrary({ ...library, variants: next });
                  }}
                  aria-label={`Edit weight option ${variant.label}`}
                  className="h-8 flex-1 bg-background text-xs"
                />
                <Input
                  type="number"
                  min={0}
                  value={variant.price}
                  onChange={(e) => {
                    const next = [...library.variants];
                    next[idx] = {
                      ...variant,
                      price: Math.max(0, Math.round(Number(e.target.value) || 0)),
                    };
                    persistLibrary({ ...library, variants: next });
                  }}
                  aria-label={`Edit price for ${variant.label}`}
                  className="h-8 w-20 bg-background text-xs tabular-nums"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${variant.label}`}
                  onClick={() =>
                    persistLibrary({
                      ...library,
                      variants: library.variants.filter((_, i) => i !== idx),
                    })
                  }
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* Flavours */}
        <section className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs">
          <h3 className="font-serif text-xl font-semibold text-foreground">Flavours</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Set default +₹ extra charge (0 for base flavour)
          </p>

          <div className="mt-4 flex gap-2">
            <Input
              value={newFlavorName}
              onChange={(e) => setNewFlavorName(e.target.value)}
              placeholder="e.g., Lotus Biscoff"
              aria-label="New flavour name"
              className="h-9 flex-1 bg-background text-xs"
            />
            <Input
              type="number"
              value={newFlavorDelta}
              onChange={(e) => setNewFlavorDelta(e.target.value)}
              placeholder="+₹"
              aria-label="New flavour extra price"
              className="h-9 w-20 bg-background text-xs tabular-nums"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleAddFlavor}
              aria-label="Add flavour option"
              className="h-9 bg-primary px-3 text-xs text-primary-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div data-lenis-prevent className="mt-4 max-h-96 space-y-2 overflow-y-auto overscroll-contain pr-1">
            {library.flavors.map((flavor, idx) => (
              <div key={`${flavor.name}-${idx}`} className="flex items-center gap-2">
                <Input
                  value={flavor.name}
                  onChange={(e) => {
                    const next = [...library.flavors];
                    next[idx] = { ...flavor, name: e.target.value };
                    persistLibrary({ ...library, flavors: next });
                  }}
                  aria-label={`Edit flavour ${flavor.name}`}
                  className="h-8 flex-1 bg-background text-xs"
                />
                <Input
                  type="number"
                  value={flavor.priceDelta}
                  onChange={(e) => {
                    const next = [...library.flavors];
                    next[idx] = {
                      ...flavor,
                      priceDelta: Math.round(Number(e.target.value) || 0),
                    };
                    persistLibrary({ ...library, flavors: next });
                  }}
                  aria-label={`Edit extra price for ${flavor.name}`}
                  className="h-8 w-20 bg-background text-xs tabular-nums"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${flavor.name}`}
                  onClick={() =>
                    persistLibrary({
                      ...library,
                      flavors: library.flavors.filter((_, i) => i !== idx),
                    })
                  }
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* Toppings & Add-ons */}
        <section className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs">
          <h3 className="font-serif text-xl font-semibold text-foreground">
            Toppings &amp; Add-ons
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Sprinkles, chocolate chips, toppers, fresh flowers, nuts
          </p>

          <div className="mt-4 flex gap-2">
            <Input
              value={newToppingName}
              onChange={(e) => setNewToppingName(e.target.value)}
              placeholder="e.g., Fresh Strawberries"
              aria-label="New topping name"
              className="h-9 flex-1 bg-background text-xs"
            />
            <Input
              type="number"
              min={0}
              value={newToppingPrice}
              onChange={(e) => setNewToppingPrice(e.target.value)}
              placeholder="₹"
              aria-label="New topping price"
              className="h-9 w-20 bg-background text-xs tabular-nums"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleAddTopping}
              aria-label="Add topping option"
              className="h-9 bg-primary px-3 text-xs text-primary-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div data-lenis-prevent className="mt-4 max-h-96 space-y-2 overflow-y-auto overscroll-contain pr-1">
            {library.toppings.map((topping, idx) => (
              <div key={`${topping.name}-${idx}`} className="flex items-center gap-2">
                <Input
                  value={topping.name}
                  onChange={(e) => {
                    const next = [...library.toppings];
                    next[idx] = { ...topping, name: e.target.value };
                    persistLibrary({ ...library, toppings: next });
                  }}
                  aria-label={`Edit topping ${topping.name}`}
                  className="h-8 flex-1 bg-background text-xs"
                />
                <Input
                  type="number"
                  min={0}
                  value={topping.price}
                  onChange={(e) => {
                    const next = [...library.toppings];
                    next[idx] = {
                      ...topping,
                      price: Math.max(0, Math.round(Number(e.target.value) || 0)),
                    };
                    persistLibrary({ ...library, toppings: next });
                  }}
                  aria-label={`Edit price for ${topping.name}`}
                  className="h-8 w-20 bg-background text-xs tabular-nums"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${topping.name}`}
                  onClick={() =>
                    persistLibrary({
                      ...library,
                      toppings: library.toppings.filter((_, i) => i !== idx),
                    })
                  }
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-xl font-semibold">
              Reset option lists to defaults?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This restores the default weights, cupcake/pastry packs, flavours, and toppings in your master list. Existing products keep their own saved options.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const defaults = resetBakeryOptionLibrary();
                setLibrary(defaults);
                setResetOpen(false);
                toast.success('Master bakery option lists restored.');
              }}
            >
              Restore Defaults
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
