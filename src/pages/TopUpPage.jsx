import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, LoaderCircle, MessageCircle, ShieldCheck, Store, } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { DiamondCard } from "../components/common/DiamondCard";
import { EmptyState } from "../components/common/EmptyState";
import { LoadingSkeleton } from "../components/common/LoadingSkeleton";
import { Seo } from "../components/common/Seo";
import { TopUpFieldControl } from "../components/topup/TopUpFieldControl";
import { TopUpCategoryDirectory } from "../components/topup/TopUpCategoryDirectory";
import { OrderSuccessState } from "../components/topup/OrderSuccessState";
import { TopUpStepper } from "../components/topup/TopUpStepper";
import { useOrders } from "../hooks/useOrders";
import { useSettings } from "../hooks/useSettings";
import { useTopUpCatalog } from "../hooks/useTopUpCatalog";
import { sanitizeFreeFireUid, validateFreeFireUid, verifyFreeFireUid } from "../lib/freeFireVerification";
import { buildCategoryHref } from "../lib/topupCatalog";
import { formatCurrency } from "../lib/format";
import { DEFAULT_OG_IMAGE } from "../lib/seo";
const filterKeys = ["All", "Starter", "Mid", "Premium"];
function getPackageFromQuery(packages, queryValue) {
    if (!queryValue) {
        return null;
    }
    return packages.find((item) => item.id === queryValue || String(item.packageId) === queryValue) || null;
}
function filterPackages(packages, activeFilter) {
    if (activeFilter === "All") {
        return packages;
    }
    if (activeFilter === "Starter") {
        return packages.filter((item) => item.category === "Starter");
    }
    if (activeFilter === "Premium") {
        return packages.filter((item) => item.category === "Premium");
    }
    return packages.filter((item) => item.category === "Popular" || item.popular);
}
function createDefaultFieldValues(fields = []) {
    if (!fields.length) {
        return {};
    }
    return fields.reduce((accumulator, field) => {
        accumulator[field.key] = field.type === "select" ? field.options?.[0]?.value || "" : "";
        return accumulator;
    }, {});
}
function isEmailValid(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function isFreeFireCategory(category) {
    return category?.sectionKey === "free-fire-service" || category?.slug === "free-fire";
}
function createUidVerificationState() {
    return {
        loading: false,
        success: false,
        error: null,
        provider: null,
        verifiedUid: "",
        player: null,
        meta: null,
    };
}
export function TopUpPage() {
    const navigate = useNavigate();
    const { categorySlug } = useParams();
    const [searchParams] = useSearchParams();
    const { sections, categories, packages, loading: catalogLoading, error: catalogError } = useTopUpCatalog();
    const { createOrder } = useOrders();
    const { settings } = useSettings();
    const siteName = settings.site_name || "NRX Store";
    const deliveryMinutes = settings.delivery_time_minutes || "5";
    const whatsappNumber = settings.whatsapp_number || "+8809638089695";
    const whatsappHref = `https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}`;
    const selectedCategory = useMemo(() => categories.find((item) => item.slug === categorySlug) || null, [categories, categorySlug]);
    const categoryPackages = useMemo(() => (selectedCategory ? packages.filter((item) => item.topupCategoryId === selectedCategory.id) : []), [packages, selectedCategory]);
    const selectedCategoryFields = useMemo(() => selectedCategory?.formFields || [], [selectedCategory]);
    const [currentStep, setCurrentStep] = useState(1);
    const [activeFilter, setActiveFilter] = useState("All");
    const [selectedPackageId, setSelectedPackageId] = useState("");
    const [accountValues, setAccountValues] = useState({});
    const [customerEmail, setCustomerEmail] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("rupantor");
    const [paymentPhone, setPaymentPhone] = useState("");
    const [paymentTxnId, setPaymentTxnId] = useState("");
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [processingPayment, setProcessingPayment] = useState(false);
    const [completedOrder, setCompletedOrder] = useState(null);
    const [uidVerification, setUidVerification] = useState(createUidVerificationState);
    const verificationAbortRef = useRef(null);
    const isFreeFireFlow = isFreeFireCategory(selectedCategory);
    useEffect(() => {
        return () => {
            verificationAbortRef.current?.abort();
        };
    }, []);
    useEffect(() => {
        const requestedPackage = getPackageFromQuery(packages, searchParams.get("package"));
        if (!categorySlug && requestedPackage) {
            const targetCategory = categories.find((item) => item.id === requestedPackage.topupCategoryId);
            if (targetCategory) {
                navigate(`${buildCategoryHref(targetCategory.slug)}?package=${requestedPackage.id}`, { replace: true });
            }
        }
    }, [categories, categorySlug, navigate, packages, searchParams]);
    useEffect(() => {
        verificationAbortRef.current?.abort();
        verificationAbortRef.current = null;
        setCurrentStep(1);
        setActiveFilter("All");
        setSelectedPackageId("");
        setAccountValues(createDefaultFieldValues(selectedCategoryFields));
        setCustomerEmail("");
        setPaymentMethod("rupantor");
        setPaymentPhone("");
        setPaymentTxnId("");
        setAcceptedTerms(false);
        setUidVerification(createUidVerificationState());
    }, [selectedCategory?.id, selectedCategoryFields]);
    useEffect(() => {
        if (!selectedCategory?.id) {
            return;
        }
        const requestedPackage = getPackageFromQuery(categoryPackages, searchParams.get("package"));
        if (requestedPackage) {
            setSelectedPackageId(requestedPackage.id);
        }
    }, [categoryPackages, searchParams, selectedCategory?.id]);
    const selectedPackage = categoryPackages.find((item) => item.id === selectedPackageId) || null;
    const filteredPackages = useMemo(() => filterPackages(categoryPackages, activeFilter), [activeFilter, categoryPackages]);
    const stepFields = selectedCategory?.formFields.filter((field) => (field.step || 2) === 2) || [];
    const stepTwoFields = isFreeFireFlow ? stepFields.filter((field) => field.key !== "player_uid") : stepFields;
    const uidInputValue = accountValues.player_uid || "";
    const trimmedVerifiedUid = sanitizeFreeFireUid(uidInputValue);
    const isVerifiedUidCurrent = isFreeFireFlow && uidVerification.success && uidVerification.verifiedUid === trimmedVerifiedUid;
    const canContinueFromStepTwo = !isFreeFireFlow || isVerifiedUidCurrent;
    const steps = [
        {
            id: 1,
            title: "Select package",
            description: "Choose the right category page and then select the package you want to buy.",
        },
        {
            id: 2,
            title: "Player details",
            description: "Fill in your UID, server, and any account details needed for this category.",
        },
        {
            id: 3,
            title: "Payment review",
            description: "Submit payment information, review everything, and confirm the order.",
        },
    ];
    function goToStep(step) {
        setCurrentStep(step);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function handleFieldChange(key, value) {
        setAccountValues((current) => ({
            ...current,
            [key]: value,
        }));
    }
    function handleUidChange(value) {
        const nextUid = sanitizeFreeFireUid(value);
        setAccountValues((current) => ({
            ...current,
            player_uid: nextUid,
        }));
        setUidVerification((current) => current.success && current.verifiedUid === nextUid ? current : createUidVerificationState());
    }
    async function handleVerifyUid() {
        if (!isFreeFireFlow) {
            return;
        }
        const nextUid = sanitizeFreeFireUid(accountValues.player_uid || "");
        const validationError = validateFreeFireUid(nextUid);
        if (validationError) {
            setUidVerification({
                ...createUidVerificationState(),
                error: validationError,
            });
            toast.error(validationError);
            return;
        }
        const currentAbort = verificationAbortRef.current;
        if (currentAbort) {
            currentAbort.abort();
        }
        const controller = new AbortController();
        verificationAbortRef.current = controller;
        setUidVerification((current) => ({
            ...current,
            loading: true,
            error: null,
            success: false,
            player: null,
            provider: null,
            verifiedUid: nextUid,
        }));
        try {
            const result = await verifyFreeFireUid(nextUid, controller.signal);
            if (result.success && result.player) {
                setUidVerification({
                    loading: false,
                    success: true,
                    error: null,
                    provider: result.provider || "primary",
                    verifiedUid: nextUid,
                    player: result.player,
                    meta: result.meta || null,
                });
                toast.success("UID verified successfully.");
                return;
            }
            const errorMessage = result.error || "Invalid UID or verification service unavailable.";
            setUidVerification({
                ...createUidVerificationState(),
                error: errorMessage,
                verifiedUid: nextUid,
            });
            toast.error(errorMessage);
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Verification service unavailable. Try again later.";
            setUidVerification({
                ...createUidVerificationState(),
                error: errorMessage,
                verifiedUid: nextUid,
            });
            toast.error(errorMessage);
        }
        finally {
            if (verificationAbortRef.current === controller) {
                verificationAbortRef.current = null;
            }
        }
    }
    function validateStepOne() {
        if (!selectedCategory) {
            toast.error("Please choose a category first.");
            return false;
        }
        if (!selectedPackage) {
            toast.error("Please select a package to continue.");
            return false;
        }
        return true;
    }
    function validateStepTwo() {
        if (isFreeFireFlow) {
            const uidError = validateFreeFireUid(accountValues.player_uid || "");
            if (uidError) {
                toast.error(uidError);
                return false;
            }
            if (!isVerifiedUidCurrent) {
                toast.error("Please verify the UID before continuing.");
                return false;
            }
        }
        for (const field of stepFields) {
            if (isFreeFireFlow && field.key === "player_uid") {
                continue;
            }
            const fieldValue = (accountValues[field.key] || "").trim();
            if (field.required && !fieldValue) {
                toast.error(`Please enter ${field.label}.`);
                return false;
            }
            if (field.type === "email" && fieldValue && !isEmailValid(fieldValue)) {
                toast.error(`Please enter a valid ${field.label.toLowerCase()}.`);
                return false;
            }
        }
        if (customerEmail.trim() && !isEmailValid(customerEmail.trim())) {
            toast.error("Please enter a valid email address.");
            return false;
        }
        return true;
    }
    function handleNext() {
        if (currentStep === 1) {
            if (!validateStepOne()) {
                return;
            }
            goToStep(2);
            return;
        }
        if (currentStep === 2) {
            if (!validateStepTwo()) {
                return;
            }
            goToStep(3);
        }
    }
    function resetCheckout() {
        setCompletedOrder(null);
        setCurrentStep(1);
        setSelectedPackageId("");
        setAccountValues(createDefaultFieldValues(selectedCategoryFields));
        setCustomerEmail("");
        setPaymentPhone("");
        setPaymentTxnId("");
        setAcceptedTerms(false);
    }
    async function handleSubmit(event) {
        event.preventDefault();
        if (!selectedCategory || !selectedPackage) {
            toast.error("Please choose a category and package.");
            return;
        }
        if (!validateStepTwo()) {
            return;
        }
        if (!paymentPhone.trim() || !paymentTxnId.trim()) {
            toast.error("Please enter your payment phone number and transaction ID.");
            return;
        }
        if (!acceptedTerms) {
            toast.error("Please accept the terms before confirming the order.");
            return;
        }
        const playerUid = accountValues.player_uid?.trim() ||
            accountValues.uid?.trim() ||
            accountValues.account_uid?.trim() ||
            "";
        const playerServer = accountValues.player_server?.trim() ||
            accountValues.server?.trim() ||
            "N/A";
        if (!playerUid) {
            toast.error("A player UID or account ID is required.");
            setCurrentStep(2);
            return;
        }
        setProcessingPayment(true);
        try {
            const accountDetails = Object.fromEntries(Object.entries(accountValues).filter(([, value]) => value.trim()));
            if (isFreeFireFlow && uidVerification.player) {
                Object.assign(accountDetails, {
                    verified_player_name: uidVerification.player.name,
                    verified_player_uid: uidVerification.player.uid,
                    verified_player_region: uidVerification.player.region,
                    verified_player_level: uidVerification.player.level !== null ? String(uidVerification.player.level) : "",
                    verified_player_rank: uidVerification.player.rank || "",
                    verified_player_guild: uidVerification.player.guild || "",
                    verified_player_provider: uidVerification.provider || "",
                });
            }
            const result = await createOrder({
                categoryId: selectedCategory.id,
                categoryName: selectedCategory.name,
                categorySlug: selectedCategory.slug,
                playerUid,
                playerServer,
                playerName: accountValues.player_name?.trim() || uidVerification.player?.name || null,
                packageId: selectedPackage.id,
                packageName: selectedPackage.name,
                diamonds: selectedPackage.diamonds,
                bonusDiamonds: Number(selectedPackage.bonus?.match(/\d+/)?.[0] || 0),
                amountBdt: selectedPackage.price,
                paymentMethod,
                paymentPhone: paymentPhone.trim(),
                paymentTxnId: paymentTxnId.trim(),
                customerEmail: customerEmail.trim() || null,
                accountDetails,
            });
            setCompletedOrder(result.order);
            toast.success("Order created successfully.");
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to create the order.");
        }
        finally {
            setProcessingPayment(false);
        }
    }
    if (completedOrder) {
        return (<div className="pb-16">
        <Seo title={`${selectedCategory?.name || "Top Up"} - ${siteName}`} description={selectedCategory?.heroSubtitle || "Complete your order and track it in real time."} canonicalPath={selectedCategory ? buildCategoryHref(selectedCategory.slug) : "/topup"} image={DEFAULT_OG_IMAGE}/>
        <OrderSuccessState order={completedOrder} deliveryMinutes={deliveryMinutes} whatsappHref={whatsappHref} onNewOrder={resetCheckout}/>
      </div>);
    }
    if (!categorySlug) {
        return (<div className="pb-16">
        <Seo title={`Top Up Categories - ${siteName}`} description="Choose a game or subscription category and start the 3-step checkout flow." canonicalPath="/topup" image={DEFAULT_OG_IMAGE}/>

        <section className="section-shell pt-4 pb-5 sm:pt-6">
          {catalogError ? (<div className="mb-5 rounded-[24px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-800 shadow-[0_14px_30px_rgba(245,158,11,0.08)]">
              {catalogError}
            </div>) : null}
          <div className="overflow-hidden rounded-[20px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="max-w-3xl">
              <p className="section-kicker">Top Up Directory</p>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Choose a category to start the 3-step top up flow
              </h1>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                Every category gets its own dynamic page from database data, so newly added categories and packages appear automatically without manual page creation.
              </p>
            </div>
          </div>
        </section>

        <section className="section-shell py-4">
          <TopUpCategoryDirectory sections={sections} categories={categories} loading={catalogLoading}/>
        </section>
      </div>);
    }
    if (!catalogLoading && !selectedCategory) {
        return (<div className="pb-16">
        <Seo title={`Category Not Found - ${siteName}`} description="The requested top up category was not found." canonicalPath="/topup" image={DEFAULT_OG_IMAGE}/>

        <section className="section-shell py-10">
          {catalogError ? (<div className="mb-6 rounded-[24px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-800 shadow-[0_14px_30px_rgba(245,158,11,0.08)]">
              {catalogError}
            </div>) : null}
          <EmptyState icon={Store} title="Category not found" message="The requested top up category does not exist or is not active right now."/>
          <div className="mt-8">
            <TopUpCategoryDirectory sections={sections} categories={categories}/>
          </div>
        </section>
      </div>);
    }
    return (<div className="pb-16">
      <Seo title={`${selectedCategory?.name || "Top Up"} - ${siteName}`} description={selectedCategory?.heroSubtitle || "Dynamic category-based top up checkout."} canonicalPath={selectedCategory ? buildCategoryHref(selectedCategory.slug) : "/topup"} image={DEFAULT_OG_IMAGE}/>

      <section className="section-shell pt-4 pb-3 sm:pt-6">
        {catalogError ? (<div className="mb-5 rounded-[24px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-800 shadow-[0_14px_30px_rgba(245,158,11,0.08)]">
            {catalogError}
          </div>) : null}
        <div className="overflow-hidden rounded-[28px] border border-blue-100 bg-[linear-gradient(135deg,#eff6ff,#ffffff)] p-4 shadow-[0_18px_44px_rgba(37,99,235,0.08)] sm:p-5">
          <nav className="flex flex-wrap items-center gap-y-2 text-sm text-slate-500">
            <Link to="/" className="transition hover:text-[var(--primary)]">
              Home
            </Link>
            <span className="mx-2 text-slate-300">{">"}</span>
            <Link to="/topup" className="transition hover:text-[var(--primary)]">
              Top Up
            </Link>
            <span className="mx-2 text-slate-300">{">"}</span>
            <span className="font-semibold text-[var(--primary)]">{selectedCategory?.name}</span>
          </nav>

          <div className="mt-3 grid gap-4 xl:grid-cols-[minmax(0,1fr)_250px]">
            <div>
              <p className="section-kicker">{selectedCategory?.badge || "Dynamic Category"}</p>
              <h1 className="mt-2.5 max-w-3xl text-3xl font-black tracking-tight text-slate-950 sm:text-[2.15rem]">
                {selectedCategory?.heroTitle}
              </h1>
              <p className="mt-2.5 max-w-3xl text-sm leading-6 text-slate-600 sm:text-sm">
                {selectedCategory?.heroSubtitle}
              </p>
            </div>

            <div className="rounded-[20px] border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="section-kicker">Checkout progress</p>
              <div className="mt-1.5">
                <TopUpStepper currentStep={currentStep} steps={steps} compact/>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell py-5 sm:py-7">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
          <div className="space-y-6">
            {currentStep === 1 ? (<section className="rounded-[20px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="section-kicker">Step 1</p>
                    <h2 className="mt-3 text-2xl font-black text-slate-950">Select category and package</h2>
                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      Switch categories if needed, then select the package you want from this category.
                    </p>
                  </div>
                    <div className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-[var(--primary)]">
                    {categoryPackages.length} packages
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  {categories.map((category) => (<Link key={category.id} to={buildCategoryHref(category.slug)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${category.slug === selectedCategory?.slug
                    ? "border-blue-200 bg-blue-50 text-[var(--primary)]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-[var(--primary)]"}`}>
                      {category.name}
                    </Link>))}
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  {filterKeys.map((filterKey) => (<button key={filterKey} type="button" onClick={() => setActiveFilter(filterKey)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${activeFilter === filterKey
                    ? "border-blue-200 bg-blue-50 text-[var(--primary)]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-[var(--primary)]"}`}>
                      {filterKey === "Mid" ? "Mid / Popular" : filterKey}
                    </button>))}
                </div>

                <div className="mt-5">
                  {catalogLoading ? (<LoadingSkeleton type="card" count={4} className="md:grid-cols-2"/>) : filteredPackages.length ? (<div className="grid gap-4 md:grid-cols-2">
                      {filteredPackages.map((item, index) => (<DiamondCard key={item.id} packageOption={item} selected={item.id === selectedPackageId} onSelect={() => setSelectedPackageId(item.id)} compact delay={index * 0.03}/>))}
                    </div>) : (<EmptyState icon={Store} title="No packages in this category" message="Add packages from the admin panel and they will appear here automatically."/>)}
                </div>

                <div className="mt-6 flex justify-end">
                  <button type="button" onClick={handleNext} className="btn-primary">
                    Continue to player details
                    <ArrowRight className="h-4 w-4"/>
                  </button>
                </div>
              </section>) : null}

            {currentStep === 2 ? (<section className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <p className="section-kicker">Step 2</p>
                <h2 className="mt-3 text-2xl font-black text-slate-950">Enter player details</h2>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Fill in the required account details for {selectedCategory?.name} before moving to payment.
                </p>

                <div className="mt-6 space-y-5">
                  {isFreeFireFlow ? (<div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                        <label className="block flex-1">
                          <span className="mb-2 block text-sm font-semibold text-slate-700">Free Fire UID *</span>
                          <input value={uidInputValue} onChange={(event) => handleUidChange(event.target.value)} placeholder="Enter your numeric UID" inputMode="numeric" autoComplete="off" className="input-shell"/>
                        </label>
                        <button type="button" onClick={() => void handleVerifyUid()} className="btn-primary lg:min-h-[50px]" disabled={uidVerification.loading || !uidInputValue.trim()}>
                          {uidVerification.loading ? (<LoaderCircle className="h-4 w-4 animate-spin"/>) : (<ShieldCheck className="h-4 w-4"/>)}
                          Verify UID
                        </button>
                      </div>

                      <p className="mt-3 text-xs leading-6 text-slate-500">
                        Numeric UID only. Verification happens through the backend and will try a fallback provider automatically if needed.
                      </p>

                      {uidVerification.loading ? (<div className="mt-4 rounded-[20px] border border-blue-200 bg-blue-50 p-4 text-sm font-semibold text-[var(--primary)]">
                          <div className="flex items-center gap-3">
                            <LoaderCircle className="h-4 w-4 animate-spin"/>
                            Verifying player account...
                          </div>
                        </div>) : null}

                      {uidVerification.error ? (<div className="mt-4 rounded-[20px] border border-rose-200 bg-rose-50 p-4 text-sm leading-7 text-rose-700">
                          {uidVerification.error}
                        </div>) : null}

                      {uidVerification.success && uidVerification.player ? (<div className="mt-4 rounded-[24px] border border-emerald-200 bg-emerald-50 p-5">
                          <div className="flex items-start gap-4">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white bg-white text-emerald-600 shadow-sm">
                              {uidVerification.player.avatar ? (<img src={uidVerification.player.avatar} alt={uidVerification.player.name} className="h-full w-full object-cover"/>) : (<CheckCircle2 className="h-6 w-6"/>)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-lg font-black text-slate-950">{uidVerification.player.name}</p>
                                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">
                                  Live verified via {uidVerification.provider || "primary"}
                                </span>
                              </div>
                              <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                                <p>
                                  <span className="font-semibold text-slate-950">UID:</span> {uidVerification.player.uid}
                                </p>
                                <p>
                                  <span className="font-semibold text-slate-950">Region:</span> {uidVerification.player.region}
                                </p>
                                <p>
                                  <span className="font-semibold text-slate-950">Level:</span> {uidVerification.player.level ?? "N/A"}
                                </p>
                                <p>
                                  <span className="font-semibold text-slate-950">Rank:</span> {uidVerification.player.rank || "N/A"}
                                </p>
                                <p>
                                  <span className="font-semibold text-slate-950">Guild:</span> {uidVerification.player.guild || "N/A"}
                                </p>
                                <p>
                                  <span className="font-semibold text-slate-950">Synced:</span> {uidVerification.meta?.fetchedAt ? new Date(uidVerification.meta.fetchedAt).toLocaleString() : "Now"}
                                </p>
                                <p>
                                  <span className="font-semibold text-slate-950">Latency:</span> {uidVerification.meta?.durationMs ? `${uidVerification.meta.durationMs}ms` : "N/A"}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>) : null}
                    </div>) : null}

                  {stepTwoFields.length ? (<div className="grid gap-4 md:grid-cols-2">
                      {stepTwoFields.map((field) => (<TopUpFieldControl key={field.key} field={field} value={accountValues[field.key] || ""} onChange={handleFieldChange}/>))}

                      <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-slate-700">Email (optional)</span>
                        <input type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} placeholder="Enter your email address" className="input-shell"/>
                      </label>
                    </div>) : null}
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
                  <button type="button" onClick={() => goToStep(1)} className="btn-outline">
                    <ArrowLeft className="h-4 w-4"/>
                    Back to packages
                  </button>
                  <button type="button" onClick={handleNext} className={`btn-primary ${!canContinueFromStepTwo ? "opacity-60" : ""}`} disabled={!canContinueFromStepTwo}>
                    Continue to payment
                    <ArrowRight className="h-4 w-4"/>
                  </button>
                </div>
              </section>) : null}

            {currentStep === 3 ? (<form onSubmit={handleSubmit} className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <p className="section-kicker">Step 3</p>
                <h2 className="mt-3 text-2xl font-black text-slate-950">Payment, review, and confirmation</h2>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Review the selected package, submit payment information, and confirm the order.
                </p>

                <div className="mt-6 rounded-[24px] border border-blue-100 bg-white p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Selected package</p>
                  <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xl font-black text-slate-950">{selectedPackage?.name}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {selectedPackage?.diamonds} Diamonds {selectedPackage?.bonus ? `• ${selectedPackage.bonus}` : ""}
                      </p>
                    </div>
                    <p className="text-2xl font-black text-slate-950">
                      {selectedPackage ? formatCurrency(selectedPackage.price) : "--"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-[22px] border border-blue-200 bg-blue-50 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[var(--primary)]">
                        <CreditCard className="h-5 w-5"/>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-950">Rupantor Pay</p>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          Use bKash, Nagad, Rocket, cards, or other supported payment options through one shared checkout flow.
                        </p>
                      </div>
                    </div>
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-slate-700">Payment phone number</span>
                    <input value={paymentPhone} onChange={(event) => setPaymentPhone(event.target.value)} className="input-shell"/>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-slate-700">Transaction ID</span>
                    <input value={paymentTxnId} onChange={(event) => setPaymentTxnId(event.target.value)} className="input-shell"/>
                  </label>

                  <label className="flex items-start gap-3 rounded-[22px] border border-slate-200 bg-white p-4">
                    <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} className="mt-1 h-4 w-4 rounded border-slate-300 text-[var(--primary)] focus:ring-blue-200"/>
                    <span className="text-sm leading-7 text-slate-600">
                      I confirm that the selected package, account details, and payment information are correct.
                    </span>
                  </label>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
                  <button type="button" onClick={() => goToStep(2)} className="btn-outline">
                    <ArrowLeft className="h-4 w-4"/>
                    Back to details
                  </button>
                  <button type="submit" className="btn-primary" disabled={processingPayment}>
                    {processingPayment ? (<>
                        <LoaderCircle className="h-4 w-4 animate-spin"/>
                        Confirming order
                      </>) : (<>
                        <CheckCircle2 className="h-4 w-4"/>
                        Confirm order
                      </>)}
                  </button>
                </div>
              </form>) : null}
          </div>

          <aside className="space-y-5 xl:sticky xl:top-24">
            <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="section-kicker">Order review</p>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="flex items-center justify-between gap-3">
                  <span>Category</span>
                  <span className="font-semibold text-slate-950">{selectedCategory?.name || "--"}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Package</span>
                  <span className="font-semibold text-slate-950">{selectedPackage?.name || "--"}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Total</span>
                  <span className="font-semibold text-slate-950">{selectedPackage ? formatCurrency(selectedPackage.price) : "--"}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span>Estimated delivery</span>
                  <span className="font-semibold text-slate-950">{selectedPackage?.eta || `${deliveryMinutes} min`}</span>
                </div>
              </div>
            </div>

            <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="section-kicker">Instructions</p>
              <div className="mt-4 space-y-3">
                {(selectedCategory?.instructions.length ? selectedCategory.instructions : [
            "Choose the correct package for this category.",
            "Double-check all player details before moving to payment.",
            "Submit the exact payment number and transaction ID after payment.",
        ]).map((item) => (<div key={item} className="flex items-start gap-3 rounded-[20px] bg-white px-4 py-3 text-sm leading-6 text-slate-600">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]"/>
                    <span>{item}</span>
                  </div>))}
              </div>
            </div>

            <div className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="section-kicker">Support</p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Need help before confirming the order? Reach support directly with your category and package questions.
              </p>
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="btn-outline mt-5 w-full">
                <MessageCircle className="h-4 w-4"/>
                WhatsApp Support
              </a>
            </div>
          </aside>
        </div>
      </section>
    </div>);
}
