import { Linking, Platform } from 'react-native';
import Purchases, { LOG_LEVEL, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

// RevenueCat for Settle Pro (monthly / yearly subscriptions).
// Paste the iOS public SDK key ("appl_...") here once the RevenueCat app exists.
// While it is empty, Settle runs fully unlocked and shows no Pro screens at all,
// so a build can go to TestFlight before subscriptions are set up.
const IOS_KEY = '';
export const ENTITLEMENT = 'settle_pro';
const OFFERING = 'settle';

export const purchasesEnabled = Platform.OS === 'ios' && IOS_KEY.length > 0;
let configured = false;

export function initPurchases(onChange: (isPro: boolean) => void) {
  if (!purchasesEnabled || configured) return;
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

export async function getProPlans(): Promise<ProPlans> {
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
