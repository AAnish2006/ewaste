import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CATEGORY_MAP } from '../../data/categories';
import {
  Button,
  Field,
  Input,
  PartnerAvatar,
  StatusText,
  Surface,
  Textarea,
} from '../../components/common/UI';

export const PartnerProfilePage: React.FC = () => {
  const { sourcers, activeSourcerId, updateSourcerProfile } = useMarketplace();
  const partner = sourcers.find((s) => s.id === activeSourcerId) ?? sourcers[0];

  const [businessName, setBusinessName] = useState(partner.businessName);
  const [ownerName, setOwnerName] = useState(partner.ownerName);
  const [address, setAddress] = useState(partner.address);
  const [serviceRadiusKm, setServiceRadiusKm] = useState(partner.serviceRadiusKm);
  const [availability, setAvailability] = useState(partner.availability);
  const [isAvailableNow, setIsAvailableNow] = useState(partner.isAvailableNow);
  const [bio, setBio] = useState(partner.bio);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSourcerProfile(partner.id, {
      businessName,
      ownerName,
      address,
      serviceRadiusKm,
      availability,
      isAvailableNow,
      bio,
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <PartnerAvatar
            name={partner.businessName}
            src={partner.avatarUrl}
            tone={partner.avatarTone}
            size="lg"
          />
          <div>
            <h1 className="text-2xl font-bold text-[#111827]">{partner.businessName}</h1>
            <p className="text-xs text-slate-500 flex items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                {partner.verificationStatus === 'verified' ? 'Verified (demo)' : partner.verificationStatus}
              </span>
              <span>·</span>
              <span className="tabular-nums">Rating {partner.rating.toFixed(1)} ({partner.reviewCount} reviews)</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAvailableNow((v) => !v)}
          className={`px-4 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
            isAvailableNow
              ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]'
              : 'bg-slate-100 border-slate-200 text-slate-600'
          }`}
        >
          {isAvailableNow ? 'Accepting pickups' : 'Paused'}
        </button>
      </div>

      <Surface className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Business details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Business name">
              <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} required />
            </Field>
            <Field label="Owner name">
              <Input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required />
            </Field>
            <Field label="Service radius (km)">
              <Input
                type="number"
                min={2}
                max={100}
                value={serviceRadiusKm}
                onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
              />
            </Field>
            <Field label="Availability schedule">
              <Input value={availability} onChange={(e) => setAvailability(e.target.value)} />
            </Field>
          </div>
          <Field label="Business address">
            <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
          </Field>
          <Field label="Business description">
            <Textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
          </Field>
          <div className="pt-1">
            <p className="text-xs font-medium text-slate-500 mb-1">Categories accepted</p>
            <p className="text-sm text-[#111827]">
              {partner.categories.map((c) => CATEGORY_MAP[c]?.name).join(' · ')}
            </p>
          </div>
          <div className="pt-2">
            <Button type="submit">Save profile</Button>
          </div>
        </form>
      </Surface>

      <Surface className="p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#111827]">Mock verification documents</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Simulated document records for prototype demonstration only — not real regulatory filings.
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {partner.documents.map((doc) => (
            <div key={doc.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-medium text-[#111827]">{doc.label}</p>
                <p className="text-xs text-slate-500 font-mono">
                  {doc.docNumber} · Uploaded {doc.uploadedAt}
                </p>
              </div>
              <StatusText status={doc.status} />
            </div>
          ))}
        </div>
      </Surface>
    </div>
  );
};
