import { LoaderCircle, PencilLine, Plus, Save, Settings2, Trash2 } from "lucide-react";
import { useBanners } from "../../hooks/useBanners";
import { useAdminDashboardData } from "../../hooks/useAdminDashboardData";
import { useCommunityLinks } from "../../hooks/useCommunityLinks";
import { useSiteAds } from "../../hooks/useSiteAds";
import { communityPlatformOptions } from "../../lib/communityLinks";
function Card(props) {
    return (<section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      {props.title ? (<div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">{props.title}</h3>
        </div>) : null}
      <div className="p-5">{props.children}</div>
    </section>);
}
function Field(props) {
    return (<label className={`block ${props.className || ""}`}>
      <span className="mb-2 block text-sm font-medium text-slate-600">{props.label}</span>
      {props.children}
    </label>);
}
export function AdminSettingsPage() {
    const { loading, saving, settingsForm, setSettingsForm, saveSettings } = useAdminDashboardData();
    const { loading: communityLoading, saving: communitySaving, links, schemaError: communitySchemaError, formState, setFormState, editingId, startEdit, resetForm, saveLink, deleteLink, toggleLink, } = useCommunityLinks();
    const { loading: adsLoading, saving: adsSaving, ads, schemaError: adsSchemaError, formState: adFormState, setFormState: setAdFormState, editingId: editingAdId, startEdit: startEditAd, resetForm: resetAdForm, saveAd, deleteAd, toggleAd, } = useSiteAds();
    const { loading: bannerLoading, saving: bannerSaving, banners, schemaError: bannerSchemaError, formState: bannerFormState, setFormState: setBannerFormState, editingId: editingBannerId, setImageFile: setBannerImageFile, imagePreview: bannerImagePreview, setImagePreview: setBannerImagePreview, startEdit: startEditBanner, resetForm: resetBannerForm, saveBanner, deleteBanner, toggleBanner, } = useBanners();
    if (loading) {
        return (<Card>
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <LoaderCircle className="h-4 w-4 animate-spin"/>
          Loading settings...
        </div>
      </Card>);
    }
    return (<div className="space-y-6">
      <Card>
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-[var(--primary)]">
            <Settings2 className="h-5 w-5"/>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Website settings</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              Update support details, storefront naming, delivery timing, and SEO copy without changing the public site layout.
            </p>
          </div>
        </div>
      </Card>

      <Card title="Storefront Controls">
        <div className="grid gap-4 lg:grid-cols-2">
          <Field label="Site Name">
            <input value={settingsForm.site_name} onChange={(event) => setSettingsForm((current) => ({ ...current, site_name: event.target.value }))} className="admin-input"/>
          </Field>
          <Field label="Tagline">
            <input value={settingsForm.site_tagline} onChange={(event) => setSettingsForm((current) => ({ ...current, site_tagline: event.target.value }))} className="admin-input"/>
          </Field>
          <Field label="WhatsApp">
            <input value={settingsForm.whatsapp_number} onChange={(event) => setSettingsForm((current) => ({ ...current, whatsapp_number: event.target.value }))} className="admin-input"/>
          </Field>
          <Field label="Delivery Minutes">
            <input value={settingsForm.delivery_time_minutes} onChange={(event) => setSettingsForm((current) => ({ ...current, delivery_time_minutes: event.target.value }))} className="admin-input"/>
          </Field>
          <Field label="Contact Email">
            <input value={settingsForm.contact_email} onChange={(event) => setSettingsForm((current) => ({ ...current, contact_email: event.target.value }))} className="admin-input"/>
          </Field>
          <Field label="SEO Description" className="lg:col-span-2">
            <textarea value={settingsForm.seo_description} onChange={(event) => setSettingsForm((current) => ({ ...current, seo_description: event.target.value }))} rows={4} className="admin-input min-h-[120px] resize-y"/>
          </Field>
        </div>

        <button type="button" onClick={() => void saveSettings()} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white" disabled={saving}>
          <Save className="h-4 w-4"/>
          Save Settings
        </button>
      </Card>

      <Card title="Community Links">
        {communitySchemaError ? <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{communitySchemaError}</div> : null}

        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
            {communityLoading ? (<div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">Loading community links...</div>) : links.length ? (links.map((link) => (<div key={link.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">{link.platformName}</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${link.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          {link.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <h4 className="mt-2 text-base font-semibold text-slate-900">{link.title}</h4>
                      <p className="mt-1 text-sm text-slate-500">{link.description}</p>
                      <p className="mt-2 break-all text-sm text-slate-600">{link.linkUrl}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <button type="button" className="admin-btn-secondary" onClick={() => startEdit(link)}>
                        <PencilLine className="h-4 w-4"/>
                        Edit
                      </button>
                      <button type="button" className="admin-btn-secondary" onClick={() => void toggleLink(link.id, !link.isActive)} disabled={communitySaving}>
                        {link.isActive ? "Disable" : "Enable"}
                      </button>
                      <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50" onClick={() => void deleteLink(link.id)} disabled={communitySaving}>
                        <Trash2 className="h-4 w-4"/>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>))) : (<div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">No community links found yet.</div>)}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-base font-semibold text-slate-900">{editingId ? "Edit Discord CTA" : "Add Discord CTA"}</h4>
              {editingId ? (<button type="button" className="text-sm font-semibold text-[var(--primary)]" onClick={resetForm}>
                  Cancel
                </button>) : null}
            </div>

            <div className="mt-4 grid gap-4">
              <Field label="Platform">
                <select value={formState.platform_name} onChange={(event) => setFormState((current) => ({ ...current, platform_name: event.target.value }))} className="admin-input">
                  {communityPlatformOptions.map((option) => (<option key={option.value} value={option.value}>
                      {option.label}
                    </option>))}
                </select>
              </Field>
              <Field label="Title">
                <input value={formState.title} onChange={(event) => setFormState((current) => ({ ...current, title: event.target.value }))} className="admin-input"/>
              </Field>
              <Field label="Description">
                <textarea value={formState.description} onChange={(event) => setFormState((current) => ({ ...current, description: event.target.value }))} rows={3} className="admin-input min-h-[96px] resize-y"/>
              </Field>
              <Field label="Button Text">
                <input value={formState.button_text} onChange={(event) => setFormState((current) => ({ ...current, button_text: event.target.value }))} className="admin-input"/>
              </Field>
              <Field label="Link URL">
                <input value={formState.link_url} onChange={(event) => setFormState((current) => ({ ...current, link_url: event.target.value }))} className="admin-input"/>
              </Field>
              <Field label="Icon Key">
                <input value={formState.icon} onChange={(event) => setFormState((current) => ({ ...current, icon: event.target.value }))} className="admin-input"/>
              </Field>
              <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                <input type="checkbox" checked={formState.is_active} onChange={(event) => setFormState((current) => ({ ...current, is_active: event.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-[var(--primary)]"/>
                Active link
              </label>
            </div>

            <button type="button" onClick={() => void saveLink()} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white" disabled={communitySaving}>
              {editingId ? <PencilLine className="h-4 w-4"/> : <Plus className="h-4 w-4"/>}
              {editingId ? "Update Link" : "Add Link"}
            </button>
          </div>
        </div>
      </Card>

      <Card title="Ads Banner Settings">
        {adsSchemaError ? <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{adsSchemaError}</div> : null}
        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
            {adsLoading ? (<div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">Loading ads...</div>) : ads.length ? (ads.map((ad) => (<div key={ad.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">site_ads</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ad.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          {ad.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <h4 className="mt-2 text-base font-semibold text-slate-900">{ad.adText}</h4>
                      <p className="mt-2 break-all text-sm text-slate-600">{ad.adLink || "No link set"}</p>
                      <p className="mt-1 text-xs font-medium text-slate-500">BG: {ad.bgColor || "#0f172a"}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <button type="button" className="admin-btn-secondary" onClick={() => startEditAd(ad)}>
                        <PencilLine className="h-4 w-4"/>
                        Edit
                      </button>
                      <button type="button" className="admin-btn-secondary" onClick={() => void toggleAd(ad.id, !ad.isActive)} disabled={adsSaving}>
                        {ad.isActive ? "Disable" : "Enable"}
                      </button>
                      <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50" onClick={() => void deleteAd(ad.id)} disabled={adsSaving}>
                        <Trash2 className="h-4 w-4"/>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>))) : (<div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">No ads found yet.</div>)}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-base font-semibold text-slate-900">{editingAdId ? "Edit Ad Banner" : "Add Ad Banner"}</h4>
              {editingAdId ? (<button type="button" className="text-sm font-semibold text-[var(--primary)]" onClick={resetAdForm}>
                  Cancel
                </button>) : null}
            </div>

            <div className="mt-4 grid gap-4">
              <Field label="Ad Text">
                <textarea value={adFormState.ad_text} onChange={(event) => setAdFormState((current) => ({ ...current, ad_text: event.target.value }))} rows={3} className="admin-input min-h-[96px] resize-y"/>
              </Field>
              <Field label="Ad Link">
                <input value={adFormState.ad_link} onChange={(event) => setAdFormState((current) => ({ ...current, ad_link: event.target.value }))} className="admin-input"/>
              </Field>
              <Field label="Background Color">
                <input value={adFormState.bg_color} onChange={(event) => setAdFormState((current) => ({ ...current, bg_color: event.target.value }))} className="admin-input" placeholder="#0f172a"/>
              </Field>
              <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                <input type="checkbox" checked={adFormState.is_active} onChange={(event) => setAdFormState((current) => ({ ...current, is_active: event.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-[var(--primary)]"/>
                Active ad
              </label>
            </div>

            <button type="button" onClick={() => void saveAd()} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white" disabled={adsSaving}>
              {editingAdId ? <PencilLine className="h-4 w-4"/> : <Plus className="h-4 w-4"/>}
              {editingAdId ? "Update Ad" : "Add Ad"}
            </button>
          </div>
        </div>
      </Card>

      <Card title="Homepage Banners">
        {bannerSchemaError ? <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{bannerSchemaError}</div> : null}
        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-3">
            {bannerLoading ? (<div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-500">Loading banners...</div>) : banners.length ? (banners.map((banner) => (<div key={banner.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      <img src={banner.imageUrl} alt="Homepage banner" className="h-20 w-32 rounded-xl border border-slate-200 object-cover"/>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">banner</p>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${banner.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                            {banner.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-600 break-all">{banner.imageUrl}</p>
                        <p className="mt-1 text-xs font-medium text-slate-500">Sort: {banner.sortOrder}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <button type="button" className="admin-btn-secondary" onClick={() => startEditBanner(banner)}>
                        <PencilLine className="h-4 w-4"/>
                        Edit
                      </button>
                      <button type="button" className="admin-btn-secondary" onClick={() => void toggleBanner(banner.id, !banner.isActive)} disabled={bannerSaving}>
                        {banner.isActive ? "Disable" : "Enable"}
                      </button>
                      <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50" onClick={() => void deleteBanner(banner.id)} disabled={bannerSaving}>
                        <Trash2 className="h-4 w-4"/>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>))) : (<div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">No homepage banners found yet.</div>)}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-base font-semibold text-slate-900">{editingBannerId ? "Edit Banner" : "Add Banner"}</h4>
              {editingBannerId ? (<button type="button" className="text-sm font-semibold text-[var(--primary)]" onClick={resetBannerForm}>
                  Cancel
                </button>) : null}
            </div>

            <div className="mt-4 grid gap-4">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-600">Banner Image</span>
                <input type="file" accept="image/*" className="admin-input" onChange={(event) => {
            const file = event.target.files?.[0] || null;
            setBannerImageFile(file);
            setBannerImagePreview(file ? URL.createObjectURL(file) : bannerFormState.image_url || "");
        }}/>
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                {bannerImagePreview ? (<img src={bannerImagePreview} alt="Banner preview" className="h-16 w-28 rounded-lg border border-slate-200 object-cover"/>) : (<div className="flex h-16 w-28 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs font-medium text-slate-400">
                    Preview
                  </div>)}
                <button type="button" className="btn-outline" onClick={() => {
            setBannerImageFile(null);
            setBannerImagePreview("");
            setBannerFormState((current) => ({ ...current, image_url: "" }));
        }}>
                  Remove Image
                </button>
              </div>
              <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
                <input type="checkbox" checked={bannerFormState.is_active} onChange={(event) => setBannerFormState((current) => ({ ...current, is_active: event.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-[var(--primary)]"/>
                Active banner
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-600">Sort Order</span>
                <input value={bannerFormState.sort_order} onChange={(event) => setBannerFormState((current) => ({ ...current, sort_order: event.target.value }))} className="admin-input" inputMode="numeric"/>
              </label>
            </div>

            <button type="button" onClick={() => void saveBanner()} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white" disabled={bannerSaving}>
              {editingBannerId ? <PencilLine className="h-4 w-4"/> : <Plus className="h-4 w-4"/>}
              {editingBannerId ? "Update Banner" : "Add Banner"}
            </button>
          </div>
        </div>
      </Card>

    </div>);
}
