import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CategoryId,
  Customer,
  Dispute,
  IncomingMaterialLog,
  IndianCity,
  Listing,
  Pickup,
  PickupStage,
  PlatformConfig,
  Quotation,
  Recycler,
  Sourcer,
  ToastMessage,
  Transaction,
  UserRole,
  VerificationStatus,
} from '../types';
import { INITIAL_CUSTOMERS } from '../data/customers';
import { INITIAL_SOURCERS } from '../data/sourcers';
import { INITIAL_RECYCLERS } from '../data/recyclers';
import { INITIAL_LISTINGS } from '../data/listings';
import { INITIAL_QUOTATIONS } from '../data/quotations';
import { buildTimeline, INITIAL_PICKUPS, PICKUP_STAGES_META } from '../data/pickups';
import {
  INITIAL_DISPUTES,
  INITIAL_INCOMING_MATERIALS,
  INITIAL_TRANSACTIONS,
} from '../data/transactions';

const STORAGE_KEY = 'reloop_marketplace_demo_v1';

interface PersistedState {
  role: UserRole;
  city: IndianCity;
  customers: Customer[];
  sourcers: Sourcer[];
  recyclers: Recycler[];
  listings: Listing[];
  quotations: Quotation[];
  pickups: Pickup[];
  transactions: Transaction[];
  disputes: Dispute[];
  incomingMaterials: IncomingMaterialLog[];
  savedSourcerIds: string[];
  rejectedRequestIds: string[];
  config: PlatformConfig;
  activeCustomerId: string;
  activeSourcerId: string;
  activeRecyclerId: string;
}

const DEFAULT_CONFIG: PlatformConfig = {
  commissionPercent: 8,
  bulkCommissionPercent: 4,
  minPickupWeightKg: 1,
  defaultServiceRadiusKm: 20,
  maxFreePickupSlotsPerDay: 6,
  autoAssignVerifiedPartners: true,
  allowInstantQuotes: true,
  serviceCities: {
    Coimbatore: true,
    Chennai: true,
    Bengaluru: true,
    Hyderabad: true,
    Pune: true,
  },
  disabledCategories: [],
};

const getInitialState = (): PersistedState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.listings && parsed.sourcers && parsed.pickups) {
        return {
          role: parsed.role ?? 'customer',
          city: parsed.city ?? 'Bengaluru',
          customers: parsed.customers ?? INITIAL_CUSTOMERS,
          sourcers: parsed.sourcers ?? INITIAL_SOURCERS,
          recyclers: parsed.recyclers ?? INITIAL_RECYCLERS,
          listings: parsed.listings ?? INITIAL_LISTINGS,
          quotations: parsed.quotations ?? INITIAL_QUOTATIONS,
          pickups: parsed.pickups ?? INITIAL_PICKUPS,
          transactions: parsed.transactions ?? INITIAL_TRANSACTIONS,
          disputes: parsed.disputes ?? INITIAL_DISPUTES,
          incomingMaterials: parsed.incomingMaterials ?? INITIAL_INCOMING_MATERIALS,
          savedSourcerIds: parsed.savedSourcerIds ?? ['src-01', 'src-03'],
          rejectedRequestIds: parsed.rejectedRequestIds ?? [],
          config: parsed.config ?? DEFAULT_CONFIG,
          activeCustomerId: parsed.activeCustomerId ?? 'cust-01',
          activeSourcerId: parsed.activeSourcerId ?? 'src-01',
          activeRecyclerId: parsed.activeRecyclerId ?? 'rec-01',
        };
      }
    }
  } catch {
    // Fallback to clean mock state
  }

  return {
    role: 'customer',
    city: 'Bengaluru',
    customers: INITIAL_CUSTOMERS,
    sourcers: INITIAL_SOURCERS,
    recyclers: INITIAL_RECYCLERS,
    listings: INITIAL_LISTINGS,
    quotations: INITIAL_QUOTATIONS,
    pickups: INITIAL_PICKUPS,
    transactions: INITIAL_TRANSACTIONS,
    disputes: INITIAL_DISPUTES,
    incomingMaterials: INITIAL_INCOMING_MATERIALS,
    savedSourcerIds: ['src-01', 'src-03'],
    rejectedRequestIds: [],
    config: DEFAULT_CONFIG,
    activeCustomerId: 'cust-01',
    activeSourcerId: 'src-01',
    activeRecyclerId: 'rec-01',
  };
};

interface MarketplaceContextValue extends PersistedState {
  toasts: ToastMessage[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  setRole: (role: UserRole) => void;
  setCity: (city: IndianCity) => void;
  notify: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  toggleSavedSourcer: (sourcerId: string) => void;
  createListing: (input: Omit<Listing, 'id' | 'createdAt' | 'status'>) => Listing;
  submitQuotation: (input: {
    listingId: string;
    sourcerId: string;
    offeredPrice: number;
    pickupDate: string;
    pickupTimeSlot: string;
    notes: string;
    isBulkQuote?: boolean;
  }) => Quotation;
  rejectIncomingRequest: (listingId: string) => void;
  acceptQuotation: (quotationId: string) => Quotation | undefined;
  schedulePickup: (input: {
    listingId: string;
    quotationId: string;
    scheduledDate: string;
    timeSlot: string;
    address: string;
    contactPhone: string;
  }) => Pickup | undefined;
  advancePickupStage: (pickupId: string, nextStage?: PickupStage, finalPrice?: number) => void;
  updateSourcerProfile: (sourcerId: string, patch: Partial<Sourcer>) => void;
  updateCustomerProfile: (customerId: string, patch: Partial<Customer>) => void;
  updatePartnerVerification: (
    entityType: 'sourcer' | 'recycler',
    id: string,
    status: VerificationStatus
  ) => void;
  updateDisputeStatus: (disputeId: string, status: Dispute['status']) => void;
  addIncomingMaterial: (log: Omit<IncomingMaterialLog, 'id'>) => void;
  updateMaterialStatus: (id: string, status: IncomingMaterialLog['status']) => void;
  updateConfig: (patch: Partial<PlatformConfig>) => void;
  toggleServiceCity: (city: IndianCity) => void;
  toggleDisabledCategory: (categoryId: CategoryId) => void;
  resetDemoData: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in demo mode
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const setRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, role }));
  }, []);

  const setCity = useCallback(
    (city: IndianCity) => {
      setState((prev) => ({ ...prev, city }));
      notify(`Location switched to ${city}`, 'Showing collectors and listings in this city.', 'info');
    },
    [notify]
  );

  const toggleSavedSourcer = useCallback(
    (sourcerId: string) => {
      setState((prev) => {
        const exists = prev.savedSourcerIds.includes(sourcerId);
        const sourcer = prev.sourcers.find((s) => s.id === sourcerId);
        const nextIds = exists
          ? prev.savedSourcerIds.filter((id) => id !== sourcerId)
          : [...prev.savedSourcerIds, sourcerId];
        if (sourcer) {
          notify(
            exists ? 'Removed from saved' : 'Collector saved',
            sourcer.businessName,
            'info'
          );
        }
        return { ...prev, savedSourcerIds: nextIds };
      });
    },
    [notify]
  );

  const createListing = useCallback(
    (input: Omit<Listing, 'id' | 'createdAt' | 'status'>): Listing => {
      const newId = `lst-${Math.floor(200 + Math.random() * 799)}`;
      const newListing: Listing = {
        ...input,
        id: newId,
        status: 'quoted',
        createdAt: new Date().toISOString(),
      };

      // Generate 3 realistic simulated quotations immediately so the user can compare offers right away
      const baseValue = Math.max(input.expectedPrice, 500);
      const citySourcers = state.sourcers.filter((s) => s.city === input.city);
      const pool = citySourcers.length >= 3 ? citySourcers.slice(0, 3) : state.sourcers.slice(0, 3);
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

      const autoQuotes: Quotation[] = pool.map((s, idx) => {
        const multiplier = idx === 0 ? 1.08 : idx === 1 ? 0.99 : 1.03;
        const offeredPrice = Math.round((baseValue * multiplier) / 50) * 50;
        const slots = ['10:00 AM – 12:00 PM', '2:00 PM – 4:00 PM', '4:00 PM – 6:00 PM'];
        return {
          id: `q-${Date.now()}-${idx}`,
          listingId: newId,
          sourcerId: s.id,
          sourcerName: s.businessName,
          sourcerRating: s.rating,
          distanceKm: Number((s.distanceKm + idx * 1.1).toFixed(1)),
          offeredPrice,
          pickupDate: tomorrow,
          pickupTimeSlot: slots[idx % slots.length],
          estimatedArrivalText: idx === 0 ? 'Pickup in 2 hrs' : idx === 1 ? 'Same-day evening' : 'Tomorrow morning',
          notes:
            idx === 0
              ? 'Digital doorstep weighing with instant simulated UPI payout.'
              : idx === 1
                ? 'Includes ESD packing bag and free dismantling check.'
                : 'Best value for refurbishable hardware components.',
          status: 'pending',
          createdAt: new Date().toISOString(),
          isVerified: s.verificationStatus === 'verified',
        };
      });

      setState((prev) => ({
        ...prev,
        listings: [newListing, ...prev.listings],
        quotations: [...autoQuotes, ...prev.quotations],
      }));

      notify(
        'Listing submitted',
        `3 simulated collector quotes generated for ${input.title}.`,
        'success'
      );
      return newListing;
    },
    [notify, state.sourcers]
  );

  const submitQuotation = useCallback(
    (input: {
      listingId: string;
      sourcerId: string;
      offeredPrice: number;
      pickupDate: string;
      pickupTimeSlot: string;
      notes: string;
      isBulkQuote?: boolean;
    }): Quotation => {
      const sourcer = state.sourcers.find((s) => s.id === input.sourcerId) ?? state.sourcers[0];
      const recycler = state.recyclers.find((r) => r.id === state.activeRecyclerId);
      const quote: Quotation = {
        id: `q-${Date.now()}`,
        listingId: input.listingId,
        sourcerId: input.isBulkQuote && recycler ? recycler.id : sourcer.id,
        sourcerName: input.isBulkQuote && recycler ? recycler.companyName : sourcer.businessName,
        sourcerRating: input.isBulkQuote && recycler ? recycler.rating : sourcer.rating,
        distanceKm: sourcer.distanceKm,
        offeredPrice: input.offeredPrice,
        pickupDate: input.pickupDate,
        pickupTimeSlot: input.pickupTimeSlot,
        estimatedArrivalText: input.isBulkQuote ? 'Bulk freight slot' : 'Confirmed slot',
        notes: input.notes,
        status: 'pending',
        createdAt: new Date().toISOString(),
        isVerified: true,
        isBulkQuote: input.isBulkQuote,
      };

      setState((prev) => ({
        ...prev,
        quotations: [quote, ...prev.quotations],
        listings: prev.listings.map((l) =>
          l.id === input.listingId && l.status === 'open' ? { ...l, status: 'quoted' } : l
        ),
      }));
      notify('Quotation submitted', `Offer of ₹${input.offeredPrice.toLocaleString('en-IN')} sent.`);
      return quote;
    },
    [notify, state.activeRecyclerId, state.recyclers, state.sourcers]
  );

  const rejectIncomingRequest = useCallback(
    (listingId: string) => {
      setState((prev) => ({
        ...prev,
        rejectedRequestIds: Array.from(new Set([...prev.rejectedRequestIds, listingId])),
      }));
      notify('Request declined', 'Removed from your incoming queue.', 'info');
    },
    [notify]
  );

  const acceptQuotation = useCallback(
    (quotationId: string): Quotation | undefined => {
      const target = state.quotations.find((q) => q.id === quotationId);
      if (!target) return undefined;

      setState((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) => {
          if (q.listingId !== target.listingId) return q;
          return { ...q, status: q.id === quotationId ? 'accepted' : 'rejected' };
        }),
        listings: prev.listings.map((l) =>
          l.id === target.listingId
            ? { ...l, status: 'accepted', acceptedQuotationId: quotationId }
            : l
        ),
      }));

      notify(
        'Offer accepted',
        `${target.sourcerName} selected. Proceed to schedule your doorstep pickup.`,
        'success'
      );
      return target;
    },
    [notify, state.quotations]
  );

  const schedulePickup = useCallback(
    (input: {
      listingId: string;
      quotationId: string;
      scheduledDate: string;
      timeSlot: string;
      address: string;
      contactPhone: string;
    }): Pickup | undefined => {
      const listing = state.listings.find((l) => l.id === input.listingId);
      const quote = state.quotations.find((q) => q.id === input.quotationId);
      if (!listing || !quote) return undefined;
      const sourcer = state.sourcers.find((s) => s.id === quote.sourcerId) ?? state.sourcers[0];

      const pickupId = `pkp-${Math.floor(500 + Math.random() * 499)}`;
      const newPickup: Pickup = {
        id: pickupId,
        listingId: listing.id,
        listingTitle: listing.title,
        categoryId: listing.categoryId,
        customerId: listing.customerId,
        customerName: listing.customerName,
        customerPhone: input.contactPhone,
        sourcerId: sourcer.id,
        sourcerName: quote.sourcerName,
        sourcerPhone: sourcer.phone,
        city: listing.city,
        address: input.address,
        scheduledDate: input.scheduledDate,
        timeSlot: input.timeSlot,
        agreedPrice: quote.offeredPrice,
        finalPrice: quote.offeredPrice,
        weightKg: listing.estimatedWeightKg,
        stage: 'confirmed',
        status: 'scheduled',
        paymentStatus: 'awaiting',
        otpCode: String(Math.floor(1000 + Math.random() * 8999)),
        timeline: buildTimeline('confirmed', new Date().toISOString()),
      };

      setState((prev) => ({
        ...prev,
        pickups: [newPickup, ...prev.pickups],
        listings: prev.listings.map((l) =>
          l.id === listing.id ? { ...l, status: 'scheduled' } : l
        ),
      }));

      notify('Pickup scheduled', `Booking ${pickupId.toUpperCase()} confirmed for ${input.scheduledDate}.`);
      return newPickup;
    },
    [notify, state.listings, state.quotations, state.sourcers]
  );

  const advancePickupStage = useCallback(
    (pickupId: string, explicitStage?: PickupStage, finalPrice?: number) => {
      setState((prev) => {
        const target = prev.pickups.find((p) => p.id === pickupId);
        if (!target) return prev;
        const idx = PICKUP_STAGES_META.findIndex((s) => s.stage === target.stage);
        const nextStage =
          explicitStage ??
          PICKUP_STAGES_META[Math.min(idx + 1, PICKUP_STAGES_META.length - 1)].stage;
        const nextStatus: Pickup['status'] =
          nextStage === 'completed'
            ? 'completed'
            : nextStage === 'confirmed'
              ? 'scheduled'
              : nextStage === 'assigned'
                ? 'accepted'
                : 'in_progress';
        const priceToUse = finalPrice ?? target.finalPrice;
        const nextIdx = PICKUP_STAGES_META.findIndex((s) => s.stage === nextStage);

        const updatedTimeline = target.timeline.map((step, i) => ({
          ...step,
          completed: i <= nextIdx,
          timestamp:
            i <= nextIdx ? step.timestamp ?? new Date().toISOString() : undefined,
        }));

        const updatedPickups = prev.pickups.map((p) =>
          p.id === pickupId
            ? {
                ...p,
                stage: nextStage,
                status: nextStatus,
                finalPrice: priceToUse,
                paymentStatus: nextStage === 'completed' ? 'processed_demo' : p.paymentStatus,
                timeline: updatedTimeline,
              }
            : p
        );

        let updatedTransactions = prev.transactions;
        if (nextStage === 'completed' && target.stage !== 'completed') {
          const commissionPercent = prev.config.commissionPercent;
          const commissionAmount = Math.round((priceToUse * commissionPercent) / 100);
          updatedTransactions = [
            {
              id: `txn-${Math.floor(1000 + Math.random() * 8999)}`,
              pickupId: target.id,
              listingTitle: target.listingTitle,
              categoryId: target.categoryId,
              city: target.city,
              customerName: target.customerName,
              sourcerName: target.sourcerName,
              grossAmount: priceToUse,
              commissionPercent,
              commissionAmount,
              netPayout: priceToUse - commissionAmount,
              weightKg: target.weightKg,
              date: new Date().toISOString().split('T')[0],
              type: 'customer_sale',
              status: 'completed',
            },
            ...prev.transactions,
          ];
        }

        const nextListingStatus: Listing['status'] =
          nextStage === 'completed' ? 'completed' : 'in_progress';
        const updatedListings = prev.listings.map((l) =>
          l.id === target.listingId
            ? {
                ...l,
                status: nextListingStatus,
              }
            : l
        );

        return {
          ...prev,
          pickups: updatedPickups,
          transactions: updatedTransactions,
          listings: updatedListings,
        };
      });
      notify('Pickup status updated', 'Simulated timeline synchronized across all roles.');
    },
    [notify]
  );

  const updateSourcerProfile = useCallback(
    (sourcerId: string, patch: Partial<Sourcer>) => {
      setState((prev) => ({
        ...prev,
        sourcers: prev.sourcers.map((s) => (s.id === sourcerId ? { ...s, ...patch } : s)),
      }));
      notify('Profile updated', 'Partner details saved to local demo storage.');
    },
    [notify]
  );

  const updateCustomerProfile = useCallback(
    (customerId: string, patch: Partial<Customer>) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...patch } : c)),
      }));
      notify('Settings saved', 'Customer profile updated locally.');
    },
    [notify]
  );

  const updatePartnerVerification = useCallback(
    (entityType: 'sourcer' | 'recycler', id: string, status: VerificationStatus) => {
      setState((prev) => {
        if (entityType === 'sourcer') {
          return {
            ...prev,
            sourcers: prev.sourcers.map((s) =>
              s.id === id
                ? {
                    ...s,
                    verificationStatus: status,
                    documents: s.documents.map((d) => ({
                      ...d,
                      status: status === 'verified' ? 'approved' : status === 'rejected' ? 'rejected' : 'submitted',
                    })),
                  }
                : s
            ),
          };
        }
        return {
          ...prev,
          recyclers: prev.recyclers.map((r) =>
            r.id === id
              ? {
                  ...r,
                  verificationStatus: status,
                  documents: r.documents.map((d) => ({
                    ...d,
                    status: status === 'verified' ? 'approved' : status === 'rejected' ? 'rejected' : 'submitted',
                  })),
                }
              : r
          ),
        };
      });
      notify(
        status === 'verified' ? 'Partner approved (demo)' : 'Partner status updated',
        `Verification set to ${status} in local state.`,
        status === 'rejected' ? 'error' : 'success'
      );
    },
    [notify]
  );

  const updateDisputeStatus = useCallback(
    (disputeId: string, status: Dispute['status']) => {
      setState((prev) => ({
        ...prev,
        disputes: prev.disputes.map((d) => (d.id === disputeId ? { ...d, status } : d)),
      }));
      notify('Dispute updated', `Marked as ${status}.`, 'info');
    },
    [notify]
  );

  const addIncomingMaterial = useCallback(
    (log: Omit<IncomingMaterialLog, 'id'>) => {
      const next: IncomingMaterialLog = {
        ...log,
        id: `mat-${Math.floor(600 + Math.random() * 399)}`,
      };
      setState((prev) => ({
        ...prev,
        incomingMaterials: [next, ...prev.incomingMaterials],
      }));
      notify('Batch recorded', `${log.batchCode} added to incoming ledger.`);
    },
    [notify]
  );

  const updateMaterialStatus = useCallback(
    (id: string, status: IncomingMaterialLog['status']) => {
      setState((prev) => ({
        ...prev,
        incomingMaterials: prev.incomingMaterials.map((m) => (m.id === id ? { ...m, status } : m)),
      }));
      notify('Batch status updated', `Moved to ${status.replace('_', ' ')}.`, 'info');
    },
    [notify]
  );

  const updateConfig = useCallback(
    (patch: Partial<PlatformConfig>) => {
      setState((prev) => ({ ...prev, config: { ...prev.config, ...patch } }));
      notify('Configuration saved', 'Demo platform rules updated.');
    },
    [notify]
  );

  const toggleServiceCity = useCallback((city: IndianCity) => {
    setState((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        serviceCities: {
          ...prev.config.serviceCities,
          [city]: !prev.config.serviceCities[city],
        },
      },
    }));
  }, []);

  const toggleDisabledCategory = useCallback((categoryId: CategoryId) => {
    setState((prev) => {
      const exists = prev.config.disabledCategories.includes(categoryId);
      return {
        ...prev,
        config: {
          ...prev.config,
          disabledCategories: exists
            ? prev.config.disabledCategories.filter((c) => c !== categoryId)
            : [...prev.config.disabledCategories, categoryId],
        },
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      role: 'customer',
      city: 'Bengaluru',
      customers: INITIAL_CUSTOMERS,
      sourcers: INITIAL_SOURCERS,
      recyclers: INITIAL_RECYCLERS,
      listings: INITIAL_LISTINGS,
      quotations: INITIAL_QUOTATIONS,
      pickups: INITIAL_PICKUPS,
      transactions: INITIAL_TRANSACTIONS,
      disputes: INITIAL_DISPUTES,
      incomingMaterials: INITIAL_INCOMING_MATERIALS,
      savedSourcerIds: ['src-01', 'src-03'],
      rejectedRequestIds: [],
      config: DEFAULT_CONFIG,
      activeCustomerId: 'cust-01',
      activeSourcerId: 'src-01',
      activeRecyclerId: 'rec-01',
    });
    notify('Demo data restored', 'All records reset to default fictional dataset.', 'info');
  }, [notify]);

  return (
    <MarketplaceContext.Provider
      value={{
        ...state,
        toasts,
        searchQuery,
        setSearchQuery,
        setRole,
        setCity,
        notify,
        dismissToast,
        toggleSavedSourcer,
        createListing,
        submitQuotation,
        rejectIncomingRequest,
        acceptQuotation,
        schedulePickup,
        advancePickupStage,
        updateSourcerProfile,
        updateCustomerProfile,
        updatePartnerVerification,
        updateDisputeStatus,
        addIncomingMaterial,
        updateMaterialStatus,
        updateConfig,
        toggleServiceCity,
        toggleDisabledCategory,
        resetDemoData,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return ctx;
}
