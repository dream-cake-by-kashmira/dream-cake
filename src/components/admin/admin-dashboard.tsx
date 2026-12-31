'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth, useClerk, useUser } from '@clerk/nextjs';
import {
  CakeSlice,
  Download,
  Edit3,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/brand-logo';
import { AdminUnauthorized } from '@/components/admin/admin-unauthorized';
import { CakeForm } from '@/components/admin/cake-form';
import { OptionLibraryManager } from '@/components/admin/option-library-manager';
import { SafeCakeImage } from '@/components/storefront/safe-cake-image';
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
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DEFAULT_ADMIN_EMAIL,
  extractPrimaryOrFirstEmail,
  extractVerifiedClerkEmails,
  isAuthorizedAdminAccount,
} from '@/lib/admin-auth';
import {
  ApiError,
  deleteAdminProduct,
  fetchAdminDashboard,
  fetchAdminProducts,
  updateAdminProduct,
} from '@/lib/api';
import { siteConfig } from '@/lib/config';
import { getStartingPrice } from '@/lib/pricing';
import type { AdminDashboardResponse, CakeProduct } from '@/lib/types';
import { cn } from '@/lib/utils';
import { formatInrPrice, sanitizeWhatsAppNumber } from '@/lib/whatsapp';

export type AdminTab = 'dashboard' | 'cakes' | 'add' | 'options' | 'settings';

export interface AdminDashboardProps {
  initialTab?: AdminTab;
  authorizedEmailsEnv?: string;
  cloudinaryEnabled?: boolean;
}

export function AdminDashboard({
  initialTab = 'dashboard',
  authorizedEmailsEnv = DEFAULT_ADMIN_EMAIL,
  cloudinaryEnabled = false,
}: AdminDashboardProps) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user, isLoaded: isUserLoaded } = useUser();
  const { signOut } = useClerk();

  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dashboardData, setDashboardData] = useState<AdminDashboardResponse | null>(null);
  const [products, setProducts] = useState<CakeProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [authForbidden, setAuthForbidden] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingCake, setEditingCake] = useState<CakeProduct | null>(null);
  const [deletingCake, setDeletingCake] = useState<CakeProduct | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [updatingProductIds, setUpdatingProductIds] = useState<Set<string>>(() => new Set());

  const loadAllAdminData = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;

    setIsRefreshing(true);
    try {
      const token = await getToken();
      if (!token) {
        setAuthForbidden(true);
        return;
      }

      const [dashRes, productsRes] = await Promise.all([
        fetchAdminDashboard(token),
        fetchAdminProducts(token),
      ]);

      setDashboardData(dashRes);
      setProducts(productsRes.products || []);
      setCategories(productsRes.categories || []);
      setErrorMsg(null);
      setAuthForbidden(false);
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setAuthForbidden(true);
        setErrorMsg(error.message);
      } else {
        setErrorMsg(
          error instanceof Error ? error.message : 'Unable to connect to Next.js API.'
        );
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isLoaded, isSignedIn, getToken]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      await Promise.resolve();
      if (!active) return;
      await loadAllAdminData();
    };
    void run();
    return () => {
      active = false;
    };
  }, [loadAllAdminData]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      if (availabilityFilter === 'available' && !item.isAvailable) {
        return false;
      }
      if (availabilityFilter === 'unavailable' && item.isAvailable) {
        return false;
      }
      if (searchTerm.trim()) {
        const needle = searchTerm.trim().toLowerCase();
        const haystack = `${item.name} ${item.shortDescription} ${item.category}`.toLowerCase();
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      return true;
    });
  }, [products, categoryFilter, availabilityFilter, searchTerm]);

  const handleToggleAvailability = async (cake: CakeProduct, nextValue: boolean) => {
    const previous = cake.isAvailable;
    setUpdatingProductIds((current) => new Set(current).add(cake._id));
    setProducts((prev) =>
      prev.map((p) => (p._id === cake._id ? { ...p, isAvailable: nextValue } : p))
    );

    try {
      const token = await getToken();
      if (!token) throw new Error('Session expired');
      await updateAdminProduct(token, cake._id, { isAvailable: nextValue });
      toast.success(
        nextValue ? `"${cake.name}" is now available.` : `"${cake.name}" marked unavailable.`
      );
      void loadAllAdminData();
    } catch (error) {
      setProducts((prev) =>
        prev.map((p) => (p._id === cake._id ? { ...p, isAvailable: previous } : p))
      );
      toast.error(error instanceof Error ? error.message : 'Failed to update availability.');
    } finally {
      setUpdatingProductIds((current) => {
        const next = new Set(current);
        next.delete(cake._id);
        return next;
      });
    }
  };

  const handleToggleFeatured = async (cake: CakeProduct, nextValue: boolean) => {
    const previous = cake.isFeatured;
    setUpdatingProductIds((current) => new Set(current).add(cake._id));
    setProducts((prev) =>
      prev.map((p) => (p._id === cake._id ? { ...p, isFeatured: nextValue } : p))
    );

    try {
      const token = await getToken();
      if (!token) throw new Error('Session expired');
      await updateAdminProduct(token, cake._id, { isFeatured: nextValue });
      toast.success(
        nextValue ? `"${cake.name}" added to Top Cakes.` : `"${cake.name}" removed from Top Cakes.`
      );
      void loadAllAdminData();
    } catch (error) {
      setProducts((prev) =>
        prev.map((p) => (p._id === cake._id ? { ...p, isFeatured: previous } : p))
      );
      toast.error(error instanceof Error ? error.message : 'Failed to update featured status.');
    } finally {
      setUpdatingProductIds((current) => {
        const next = new Set(current);
        next.delete(cake._id);
        return next;
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCake) return;
    setIsDeleting(true);

    try {
      const token = await getToken();
      if (!token) throw new Error('Session expired');
      await deleteAdminProduct(token, deletingCake._id);
      toast.success(`Deleted "${deletingCake.name}".`);
      setDeletingCake(null);
      await loadAllAdminData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete cake.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportJson = () => {
    const json = JSON.stringify(products, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dream-cake-catalog.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Exported current cake catalogue as JSON.');
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut({ redirectUrl: '/admin/sign-in' });
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isLoaded || !isUserLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-10 w-44 bg-secondary" />
          <p className="text-sm text-muted-foreground">Verifying owner session...</p>
        </div>
      </div>
    );
  }

  const verifiedEmails = extractVerifiedClerkEmails(user?.emailAddresses);
  const clientAuthorized = isAuthorizedAdminAccount({
    userId: user?.id,
    verifiedEmails,
    allowedEmailsEnv: authorizedEmailsEnv,
  });
  const signedInEmail = extractPrimaryOrFirstEmail(
    user?.emailAddresses,
    user?.primaryEmailAddressId
  );

  if (user && !clientAuthorized) {
    return (
      <AdminUnauthorized
        userId={user.id}
        email={signedInEmail}
        expectedEmail={authorizedEmailsEnv}
      />
    );
  }

  if (authForbidden) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 shadow-xs">
          <ShieldAlert className="h-9 w-9 text-destructive" />
          <h1 className="mt-4 font-serif text-3xl font-semibold text-foreground">
            Unauthorized Account
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {errorMsg ||
              `Your Clerk account is signed in, but only the authorized owner email (${authorizedEmailsEnv}) can access admin controls.`}
          </p>

          {user?.id && (
            <div className="mt-5 space-y-2 rounded-xl border border-border bg-background p-4">
              {signedInEmail && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Signed-in Email</p>
                  <p className="mt-0.5 break-all text-sm font-semibold text-destructive">
                    {signedInEmail}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-muted-foreground">Your Clerk User ID</p>
                <p className="mt-0.5 break-all font-mono text-xs font-semibold text-foreground">
                  {user.id}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="h-10 bg-primary"
            >
              {isSigningOut ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 h-4 w-4" />
              )}
              {isSigningOut ? 'Signing out...' : 'Logout'}
            </Button>
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 border-border bg-background'
              )}
            >
              View Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'cakes', label: 'All Items', icon: CakeSlice },
    { id: 'add', label: 'Add New Item', icon: PlusCircle },
    { id: 'options', label: 'Option Lists', icon: SlidersHorizontal },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderSidebarContent = (onSelect?: () => void) => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="border-b border-border pb-4">
          <BrandLogo href="/" size="sm" />
          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-[#5b6f4e]" />
            Admin Studio
          </p>
          {signedInEmail && (
            <p className="mt-1 truncate text-[11px] font-medium text-[#9e7339]">
              {signedInEmail}
            </p>
          )}
        </div>

        <nav className="mt-5 space-y-1.5" aria-label="Admin Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  onSelect?.();
                }}
                className={cn(
                  'flex h-11 w-full items-center gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground/80 hover:bg-secondary hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2.5 border-t border-border pt-4">
        <Link
          href="/"
          className="flex h-10 w-full items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-secondary"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Storefront
        </Link>

        <Button
          type="button"
          variant="outline"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="h-10 w-full justify-start border-border bg-card text-xs font-medium text-foreground hover:bg-secondary"
        >
          {isSigningOut ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="mr-2 h-4 w-4 text-destructive" />
          )}
          {isSigningOut ? 'Signing out...' : 'Logout'}
        </Button>
      </div>
    </div>
  );

  const stats = dashboardData?.stats || {
    totalCakes: 0,
    availableCakes: 0,
    unavailableCakes: 0,
    featuredCakes: 0,
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 border-border bg-card lg:hidden"
                    aria-label="Open admin menu"
                  />
                }
              >
                <Menu className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-sidebar p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Admin Menu</SheetTitle>
                </SheetHeader>
                {renderSidebarContent(() => setMobileMenuOpen(false))}
              </SheetContent>
            </Sheet>

            <div>
              <h1 className="font-serif text-2xl font-semibold leading-none text-foreground">
                {navItems.find((i) => i.id === activeTab)?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {products.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExportJson}
                className="hidden h-9 border-border bg-card text-xs sm:inline-flex"
              >
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Export JSON
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadAllAdminData()}
              disabled={isRefreshing}
              className="h-9 border-border bg-card text-xs"
            >
              {isRefreshing ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              )}
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            {activeTab !== 'add' && (
              <Button
                type="button"
                size="sm"
                onClick={() => setActiveTab('add')}
                className="h-9 bg-primary text-xs text-primary-foreground"
              >
                <PlusCircle className="mr-1.5 h-3.5 w-3.5" />
                Add Cake
              </Button>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ebd2ce] bg-[#fcf6f5] px-4 py-3 text-xs text-[#5c4946]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#5b6f4e]" />
              <span>
                <strong className="font-semibold text-foreground">Verified via Clerk</strong>
                {' · '}
                Connected to MongoDB Atlas
                {cloudinaryEnabled ? ' · Cloudinary CDN enabled' : ' · Direct device photo mode'}
              </span>
            </div>
          </div>

          {errorMsg && !authForbidden && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-destructive/30 bg-card p-4">
              <p className="text-sm text-destructive">{errorMsg}</p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void loadAllAdminData()}
                disabled={isRefreshing}
              >
                {isRefreshing && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                {isRefreshing ? 'Retrying...' : 'Retry'}
              </Button>
            </div>
          )}

          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: 'Total Cakes', value: stats.totalCakes },
                  { label: 'Available Cakes', value: stats.availableCakes },
                  { label: 'Unavailable Cakes', value: stats.unavailableCakes },
                  { label: 'Top Cakes', value: stats.featuredCakes },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-border bg-card p-5 shadow-xs"
                  >
                    <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
                    {isLoading ? (
                      <Skeleton className="mt-2 h-8 w-16 bg-secondary" />
                    ) : (
                      <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-foreground">
                        {metric.value}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-foreground">
                      Recently Updated Cakes
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Click Edit to adjust prices, weights, flavours, or toppings
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('cakes')}
                    className="h-9 border-border bg-background text-xs"
                  >
                    Manage All Cakes
                  </Button>
                </div>

                {isLoading ? (
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-14 w-full bg-secondary" />
                    ))}
                  </div>
                ) : !dashboardData?.recentCakes?.length ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-muted-foreground">
                      No cakes have been added yet.
                    </p>
                    <Button
                      type="button"
                      onClick={() => setActiveTab('add')}
                      className="mt-4 h-10 bg-primary text-primary-foreground"
                    >
                      Add Your First Cake
                    </Button>
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-border">
                    {dashboardData.recentCakes.map((cake) => {
                      const startingPrice = getStartingPrice(cake);
                      const variantCount = cake.variants?.length || 0;
                      return (
                        <div
                          key={cake._id}
                          className="flex flex-wrap items-center justify-between gap-4 py-3"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="relative h-12 w-16 overflow-hidden rounded-lg bg-secondary">
                              <SafeCakeImage
                                src={cake.imageUrl}
                                alt={cake.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{cake.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {cake.category} ·{' '}
                                <span className="tabular-nums">
                                  From {formatInrPrice(startingPrice)}
                                </span>
                                {variantCount > 0 ? ` (${variantCount} sizes)` : ''} ·{' '}
                                {cake.isAvailable ? 'Available' : 'Hidden'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {cake.isAvailable && (
                              <Link
                                href={`/cakes/${cake.slug}`}
                                aria-label={`View ${cake.name} on storefront`}
                                className={cn(
                                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                                  'h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground'
                                )}
                              >
                                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                                View
                              </Link>
                            )}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              aria-label={`Edit ${cake.name}`}
                              onClick={() => setEditingCake(cake)}
                              className="h-9 border-border bg-background text-xs"
                            >
                              <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                              Edit Price &amp; Options
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB: ALL CAKES */}
          {activeTab === 'cakes' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search cakes..."
                    aria-label="Search admin cakes"
                    className="h-10 bg-background pl-9"
                  />
                </div>

                <Select
                  value={categoryFilter}
                  onValueChange={(val) => val && setCategoryFilter(val)}
                >
                  <SelectTrigger className="h-10 w-full bg-background sm:w-52">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Categories</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={availabilityFilter}
                  onValueChange={(val) => val && setAvailabilityFilter(val)}
                >
                  <SelectTrigger className="h-10 w-full bg-background sm:w-44">
                    <SelectValue placeholder="Availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="available">Available Only</SelectItem>
                    <SelectItem value="unavailable">Unavailable Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-16 w-full rounded-xl bg-secondary" />
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-12 text-center shadow-xs">
                  <p className="font-serif text-2xl font-semibold text-foreground">
                    No cakes found
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {products.length === 0
                      ? 'Add your first cake to start building your storefront.'
                      : 'Try adjusting your search or filter selections.'}
                  </p>
                  <Button
                    type="button"
                    onClick={() => setActiveTab('add')}
                    className="mt-5 h-10 bg-primary text-primary-foreground"
                  >
                    Add New Cake
                  </Button>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-xs md:block">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                          <TableHead>Cake</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Starting Price</TableHead>
                          <TableHead>Available</TableHead>
                          <TableHead>Top Cake</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredProducts.map((cake) => {
                          const startingPrice = getStartingPrice(cake);
                          const variantCount = cake.variants?.length || 0;
                          return (
                            <TableRow key={cake._id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                                    <SafeCakeImage
                                      src={cake.imageUrl}
                                      alt={cake.name}
                                      fill
                                      sizes="64px"
                                      className="object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="truncate font-medium text-foreground">
                                      {cake.name}
                                    </p>
                                    <p className="max-w-xs truncate text-xs text-muted-foreground">
                                      {cake.flavors?.length || 0} flavours ·{' '}
                                      {cake.toppings?.length || 0} toppings
                                    </p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {cake.category}
                              </TableCell>
                              <TableCell className="font-medium tabular-nums">
                                <p>{formatInrPrice(startingPrice)}</p>
                                {variantCount > 0 && (
                                  <p className="text-[11px] font-normal text-muted-foreground">
                                    {variantCount} size{variantCount === 1 ? '' : 's'}
                                  </p>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={cake.isAvailable}
                                    disabled={updatingProductIds.has(cake._id)}
                                    aria-label={`Toggle availability for ${cake.name}`}
                                    onCheckedChange={(checked) =>
                                      void handleToggleAvailability(cake, Boolean(checked))
                                    }
                                  />
                                  {updatingProductIds.has(cake._id) && (
                                    <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                                  )}
                                  <span className="text-xs text-muted-foreground">
                                    {cake.isAvailable ? 'Available' : 'Hidden'}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <button
                                  type="button"
                                  disabled={updatingProductIds.has(cake._id)}
                                  aria-label={`Toggle top cake status for ${cake.name}`}
                                  onClick={() => void handleToggleFeatured(cake, !cake.isFeatured)}
                                  className={cn(
                                    'inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors',
                                    cake.isFeatured
                                      ? 'border-[#c59b5f] bg-[#fdf4e7] text-[#8a632b]'
                                      : 'border-border bg-background text-muted-foreground hover:bg-secondary'
                                  )}
                                >
                                  {updatingProductIds.has(cake._id) ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Star
                                      className={cn(
                                        'h-3.5 w-3.5',
                                        cake.isFeatured && 'fill-current'
                                      )}
                                    />
                                  )}
                                  {updatingProductIds.has(cake._id)
                                    ? 'Updating...'
                                    : cake.isFeatured
                                      ? 'Top Cake'
                                      : 'Standard'}
                                </button>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="inline-flex items-center gap-2">
                                  {cake.isAvailable && (
                                    <Link
                                      href={`/cakes/${cake.slug}`}
                                      aria-label={`View ${cake.name} on storefront`}
                                      className={cn(
                                        buttonVariants({ variant: 'ghost', size: 'sm' }),
                                        'h-8 px-2 text-xs text-muted-foreground hover:text-foreground'
                                      )}
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" />
                                    </Link>
                                  )}
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    aria-label={`Edit ${cake.name}`}
                                    onClick={() => setEditingCake(cake)}
                                    className="h-8 border-border bg-background px-2.5 text-xs"
                                  >
                                    <Edit3 className="mr-1 h-3.5 w-3.5" />
                                    Edit
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    aria-label={`Delete ${cake.name}`}
                                    onClick={() => setDeletingCake(cake)}
                                    className="h-8 px-2.5 text-xs"
                                  >
                                    <Trash2 className="mr-1 h-3.5 w-3.5" />
                                    Delete
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="grid gap-4 md:hidden">
                    {filteredProducts.map((cake) => (
                      <div
                        key={cake._id}
                        className="rounded-2xl border border-border bg-card p-4 shadow-xs"
                      >
                        <div className="flex gap-3">
                          <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary">
                            <SafeCakeImage
                              src={cake.imageUrl}
                              alt={cake.name}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-muted-foreground">{cake.category}</p>
                            <h3 className="truncate font-serif text-lg font-semibold text-foreground">
                              {cake.name}
                            </h3>
                            <p className="mt-0.5 text-sm font-semibold tabular-nums text-foreground">
                              From {formatInrPrice(getStartingPrice(cake))}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={cake.isAvailable}
                              disabled={updatingProductIds.has(cake._id)}
                              aria-label={`Toggle availability for ${cake.name}`}
                              onCheckedChange={(checked) =>
                                void handleToggleAvailability(cake, Boolean(checked))
                              }
                            />
                            {updatingProductIds.has(cake._id) && (
                              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                            )}
                            <span className="text-xs text-muted-foreground">
                              {cake.isAvailable ? 'Available' : 'Hidden'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {cake.isAvailable && (
                              <Link
                                href={`/cakes/${cake.slug}`}
                                aria-label={`View ${cake.name} on storefront`}
                                className={cn(
                                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                                  'h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground'
                                )}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                            )}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingCake(cake)}
                              className="h-9 border-border bg-background text-xs"
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => setDeletingCake(cake)}
                              className="h-9 text-xs"
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB: ADD NEW CAKE */}
          {activeTab === 'add' && (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
              <div className="mb-6 border-b border-border pb-4">
                <h2 className="font-serif text-2xl font-semibold text-foreground">
                  Add a New Cake
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Set weight/size prices, flavours, custom name option, and toppings.
                </p>
              </div>
              <CakeForm
                tokenProvider={() => getToken()}
                cloudinaryEnabled={cloudinaryEnabled}
                onSuccess={() => {
                  void loadAllAdminData();
                  setActiveTab('cakes');
                }}
              />
            </div>
          )}

          {/* TAB: OPTION LISTS */}
          {activeTab === 'options' && <OptionLibraryManager />}

          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Storefront &amp; Admin Configuration
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Update these values later in your environment config or <code className="font-mono text-xs">src/lib/config.ts</code>.
              </p>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-background p-4 sm:col-span-2">
                  <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-[#9e7339]" />
                    Pickup Location (Home Delivery Unavailable)
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">
                    {siteConfig.pickupLocation}
                  </dd>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <dt className="text-xs font-medium text-muted-foreground">Database &amp; Media</dt>
                  <dd className="mt-1 text-sm font-medium text-foreground">
                    MongoDB Atlas · {cloudinaryEnabled ? 'Cloudinary CDN' : 'Direct Device Upload'}
                  </dd>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Verified Admin Email
                  </dt>
                  <dd className="mt-1 break-all text-sm font-medium text-foreground">
                    {signedInEmail || authorizedEmailsEnv}
                  </dd>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Signed-In Clerk User ID
                  </dt>
                  <dd className="mt-1 break-all font-mono text-xs text-foreground">
                    {user?.id || 'Unavailable'}
                  </dd>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <dt className="text-xs font-medium text-muted-foreground">WhatsApp Number</dt>
                  <dd className="mt-1 text-sm font-medium tabular-nums text-foreground">
                    {sanitizeWhatsAppNumber(siteConfig.whatsappNumber)
                      ? `+${sanitizeWhatsAppNumber(siteConfig.whatsappNumber)}`
                      : 'Not set (NEXT_PUBLIC_WHATSAPP_NUMBER)'}
                  </dd>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <dt className="text-xs font-medium text-muted-foreground">Instagram URL</dt>
                  <dd className="mt-1 break-all text-sm text-foreground">
                    {siteConfig.instagramUrl || 'Not set (NEXT_PUBLIC_INSTAGRAM_URL)'}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </main>
      </div>

      {/* Edit Cake Dialog */}
      <Dialog open={Boolean(editingCake)} onOpenChange={(open) => !open && setEditingCake(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-5xl grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden bg-card p-0 sm:max-w-5xl">
          <DialogHeader className="min-w-0 border-b border-border bg-[#fcf6f5] px-4 py-4 pr-12 sm:px-8 sm:py-5 sm:pr-14">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              {editingCake && (
                <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl border border-[#ebd2ce] bg-secondary sm:h-14 sm:w-16">
                  <SafeCakeImage
                    src={editingCake.imageUrl}
                    alt={editingCake.name}
                    fill
                    priority
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium uppercase tracking-wider text-[#9e7339]">
                  {editingCake?.category || 'Bakery Item'}
                </p>
                <DialogTitle className="font-serif text-xl font-semibold leading-snug text-foreground sm:text-2xl">
                  Edit {editingCake?.name || 'Item'}
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Update prices, weights, flavours, toppings, availability, or upload a new photo.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {editingCake && (
            <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain px-4 py-5 touch-pan-y sm:px-8 sm:py-7">
              <CakeForm
                key={editingCake._id}
                tokenProvider={() => getToken()}
                initialProduct={editingCake}
                cloudinaryEnabled={cloudinaryEnabled}
                onCancel={() => setEditingCake(null)}
                onSuccess={(savedProduct) => {
                  setProducts((current) =>
                    current.map((product) =>
                      product._id === savedProduct._id ? savedProduct : product
                    )
                  );
                  setEditingCake(null);
                  void loadAllAdminData();
                }}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog
        open={Boolean(deletingCake)}
        onOpenChange={(open) => !open && setDeletingCake(null)}
      >
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-xl font-semibold">
              Delete this cake?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {`This will permanently remove "${deletingCake?.name}" from your storefront and MongoDB Atlas catalogue.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={() => void handleConfirmDelete()}
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isDeleting ? 'Deleting...' : 'Delete Cake'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
