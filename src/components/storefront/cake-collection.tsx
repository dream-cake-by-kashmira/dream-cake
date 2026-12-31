'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CakeSlice, Loader2, RefreshCw, Search, X } from 'lucide-react';
import { CakeCard } from '@/components/storefront/cake-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchPublicProducts } from '@/lib/api';
import type { CakeProduct, PaginationMeta, PublicProductsResponse } from '@/lib/types';

export const COLLECTION_PAGE_SIZE = 20;

interface CakeCollectionProps {
  initialData?: PublicProductsResponse;
  sectionId?: string;
  headingAs?: 'h1' | 'h2';
}

function CollectionSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-label="Loading items"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-card p-0"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none bg-secondary" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-3.5 w-28 bg-secondary" />
            <Skeleton className="h-6 w-3/4 bg-secondary" />
            <Skeleton className="h-4 w-full bg-secondary" />
            <Skeleton className="h-4 w-2/3 bg-secondary" />
            <div className="flex gap-2.5 pt-3">
              <Skeleton className="h-10 flex-1 rounded-lg bg-secondary" />
              <Skeleton className="h-10 flex-1 rounded-lg bg-secondary" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CakeCollection({
  initialData,
  sectionId = 'cakes',
  headingAs = 'h1',
}: CakeCollectionProps) {
  const [products, setProducts] = useState<CakeProduct[]>(initialData?.products || []);
  const [categories, setCategories] = useState<string[]>(initialData?.categories || []);
  const [pagination, setPagination] = useState<PaginationMeta>(
    initialData?.pagination || {
      page: 1,
      limit: COLLECTION_PAGE_SIZE,
      total: 0,
      totalPages: 1,
    }
  );

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [isLoading, setIsLoading] = useState(!initialData);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pageRef = useRef(1);
  const skipFirstFetchRef = useRef(Boolean(initialData));

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 200);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchBatch = useCallback(
    async (targetPage: number, mode: 'replace' | 'append', signal?: AbortSignal) => {
      try {
        const data = await fetchPublicProducts({
          search: debouncedSearch,
          category: selectedCategory,
          page: targetPage,
          limit: COLLECTION_PAGE_SIZE,
          signal,
        });

        const incoming = data.products || [];
        pageRef.current = targetPage;

        setProducts((prev) => {
          if (mode === 'replace') {
            return incoming;
          }
          const existingIds = new Set(prev.map((item) => item._id));
          const merged = [...prev];
          for (const item of incoming) {
            if (!existingIds.has(item._id)) {
              merged.push(item);
            }
          }
          return merged;
        });

        setCategories(data.categories || []);
        if (data.pagination) {
          setPagination(data.pagination);
        }
        setErrorMessage(null);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Unable to load our collection right now. Please try again.'
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [debouncedSearch, selectedCategory]
  );

  useEffect(() => {
    if (skipFirstFetchRef.current && debouncedSearch === '' && selectedCategory === 'All') {
      skipFirstFetchRef.current = false;
      return;
    }

    const controller = new AbortController();
    const run = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      pageRef.current = 1;
      setIsLoading(true);
      await fetchBatch(1, 'replace', controller.signal);
    };
    void run();

    return () => {
      controller.abort();
    };
  }, [debouncedSearch, selectedCategory, fetchBatch]);

  const handleLoadNextBatch = async () => {
    if (isLoadingMore || products.length >= pagination.total) return;
    setIsLoadingMore(true);
    const nextPage = pageRef.current + 1;
    await fetchBatch(nextPage, 'append');
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedCategory('All');
  };

  const categoryOptions = ['All', ...categories.filter((c) => c !== 'All')];
  const HeadingTag = headingAs;
  const remainingCount = Math.max(0, pagination.total - products.length);
  const nextBatchSize = Math.min(COLLECTION_PAGE_SIZE, remainingCount);

  return (
    <section
      id={sectionId}
      className="bg-secondary/20"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-6 border-b border-border/80 pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#9e7339]">
              Full Bakery Menu
            </p>
            <HeadingTag className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              All Cakes, Cupcakes &amp; Pastries
            </HeadingTag>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Pick any item to choose weight or pack size, flavour, custom name text, toppings, and special instructions.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search cakes, cupcakes, pastries..."
              aria-label="Search cakes and treats"
              className="h-11 rounded-lg border-border bg-card pl-10 pr-10 text-sm"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {categoryOptions.length > 1 && (
          <div
            className="mt-6 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Product categories"
          >
            {categoryOptions.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(category)}
                  className={`h-9 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-8" data-testid="cake-collection-results">
          {isLoading ? (
            <CollectionSkeleton />
          ) : errorMessage ? (
            <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-xs">
              <CakeSlice className="mx-auto h-9 w-9 text-[#9e7339]" strokeWidth={1.5} />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-foreground">
                Unable to load items right now
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                {errorMessage}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsLoading(true);
                  void fetchBatch(1, 'replace');
                }}
                className="mt-6 h-10 border-border bg-background hover:bg-secondary"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-xs">
              <CakeSlice className="mx-auto h-9 w-9 text-[#9e7339]" strokeWidth={1.5} />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-foreground">
                {debouncedSearch || selectedCategory !== 'All'
                  ? 'No items match your selection'
                  : 'No menu items listed yet'}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                {debouncedSearch || selectedCategory !== 'All'
                  ? 'Try clearing your search or choosing another category.'
                  : 'New handcrafted items will appear here as soon as Kashmira adds them. Please message us on WhatsApp for custom cake orders.'}
              </p>
              {(debouncedSearch || selectedCategory !== 'All') && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetFilters}
                  className="mt-6 h-10 border-border bg-background hover:bg-secondary"
                >
                  Reset Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                <span className="tabular-nums" data-testid="catalog-count-label">
                  Showing {products.length} of {pagination.total} items
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((cake) => (
                  <CakeCard key={cake._id} cake={cake} />
                ))}
              </div>

              <div className="mt-10 flex flex-col items-center justify-center gap-3 border-t border-border/80 pt-8">
                {remainingCount > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={isLoadingMore}
                    onClick={() => void handleLoadNextBatch()}
                    data-testid="load-more-cakes-btn"
                    className="h-12 min-w-56 rounded-lg border-[#d8b8b3] bg-card px-6 text-sm font-medium text-foreground shadow-xs hover:bg-secondary"
                  >
                    {isLoadingMore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoadingMore
                      ? 'Loading more items...'
                      : `Load Next ${nextBatchSize} Items (${remainingCount} more)`}
                  </Button>
                ) : (
                  <p className="text-xs font-medium text-muted-foreground tabular-nums">
                    Showing all {pagination.total} available items
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
