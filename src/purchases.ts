import { Linking, Platform } from 'react-native';
import Purchases, { LOG_LEVEL, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

// RevenueCat for Settle Pro (monthly / yearly subscriptions).
// Public SDK key (safe to ship). Clear it to "" to run fully unlocked with no Pro screens.
const IOS_KEY = 'appl_XCkafSGzSIknFfqzHLWiFZTCRtp'; // RevenueCat app "Settle (iOS)" (app006af6a370)
export const ENTITLEMENT = 'settle_pro';
const OFFERING = 'settle';

// Web preview only: localStorage "settle.previewPro" = "1" shows the locks and paywall for testing.
const webPreview =
  Platform.OS === 'web' && typeof localStorage !== 'undefined' && (() => { try { return localStorage.getItem('settle.previewPro') === '1'; } catch { return false; } })();
export const purchasesEnabled = (Platform.OS === 'ios' && IOS_KEY.length > 0) || webPreview;
let configured = false;

export function initPurchases(onChange: (isPro: boolean) => void) {
  if (Platform.OS !== 'ios' || !IOS_KEY || configured) return;
  try {
    if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.WARN);
    Purchases.configure({ apiKey: IOS_KEY });
    configured = true;
    Purchases.addCustomerInfoUpdateListener((info) => onChange(hasPro(info)));
    Purchases.getCustomerInfo().then((info) => onChange(hasPro(info))).catch(() => {});
  } catch {
    // Native module missing (Expo Go): stay on the free plan.
  }
}

const hasPro = (info: CustomerInfo) => !!info.entitlements.active[ENTITLEMENT];

export type ProPlans = { monthly: PurchasesPackage | null; annual: PurchasesPackage | null };

/** Web preview only: sample USD plans with a 7-day trial, so the paywall can be seen and tested. */
function previewPlans(): ProPlans {
  const mk = (id: string, price: number, unit: string) =>
    ({
      identifier: id,
      packageType: id,
      product: {
        identifier: `settle_pro_${unit}`,
        price,
        priceString: `$${price.toFixed(2)}`,
        currencyCode: 'USD',
        pricePerMonthString: `$${(unit === 'yearly' ? price / 12 : price).toFixed(2)}`,
        introPrice: { price: 0, priceString: '$0.00', cycles: 1, period: 'P1W', periodUnit: 'DAY', periodNumberOfUnits: 7 },
      },
    }) as unknown as PurchasesPackage;
  return { monthly: mk('$rc_monthly', 7.99, 'monthly'), annual: mk('$rc_annual', 39.99, 'yearly') };
}

export async function getProPlans(): Promise<ProPlans> {
  if (webPreview && (() => { try { return localStorage.getItem('settle.previewPlans') === '1'; } catch { return false; } })()) return previewPlans();
  if (!configured) return { monthly: null, annual: null };
  const offerings = await Purchases.getOfferings();
  const offering = offerings.all[OFFERING] ?? offerings.current;
  return { monthly: offering?.monthly ?? null, annual: offering?.annual ?? null };
}

export async function buyPro(pkg: PurchasesPackage): Promise<{ ok: boolean; cancelled?: boolean; message?: string }> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return hasPro(customerInfo) ? { ok: true } : { ok: false, message: 'The purchase went through but Pro did not unlock. Tap Restore purchase.' };
  } catch (e: any) {
    if (e?.userCancelled) return { ok: false, cancelled: true };
    return { ok: false, message: e?.message ?? 'The App Store could not complete the purchase.' };
  }
}

export async function restorePro(): Promise<boolean> {
  if (!configured) return false;
  return hasPro(await Purchases.restorePurchases());
}

export async function openManageSubscriptions() {
  try {
    if (configured) return await Purchases.showManageSubscriptions();
  } catch {}
  Linking.openURL('https://apps.apple.com/account/subscriptions');
}

/** "7-day" if this package starts with a free trial the person is eligible for, else null. */
export function freeTrialLabel(pkg: PurchasesPackage | null): string | null {
  const intro = pkg?.product.introPrice;
  if (!intro || intro.price !== 0) return null;
  const n = intro.periodNumberOfUnits;
  const unit = String(intro.periodUnit).toLowerCase();
  if (unit.startsWith('week')) return `${n * 7}-day`;
  if (unit.startsWith('month')) return `${n}-month`;
  return `${n}-day`;
}
