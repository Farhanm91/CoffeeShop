import { useState } from 'react';
import { BellRing, Save } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FormField } from '../components/ui/FormField';
import { PageHeader } from '../components/ui/PageHeader';
import { requestAdminNotifications } from '../services/messagingService';
import { useAdminData } from '../contexts/AdminDataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { ShopSettings } from '../types';

export function SettingsPage() {
  const { currentUser } = useAuth();
  const { settings, updateSettings } = useAdminData();
  const { showToast } = useToast();
  const [draft, setDraft] = useState<ShopSettings>(settings);
  const actorName = currentUser?.displayName ?? 'Admin';

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await updateSettings(
      {
        ...draft,
        preparationTime: Number(draft.preparationTime),
        taxPercentage: Number(draft.taxPercentage),
      },
      actorName,
    );
    showToast('Settings saved.');
  };

  const handleNotifications = async () => {
    const token = await requestAdminNotifications();
    showToast(token ? 'Browser notifications enabled.' : 'Notification permission was not granted.', token ? 'success' : 'info');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="System control"
        title="Settings"
        actions={
          <Button
            variant="secondary"
            icon={<BellRing className="h-4 w-4" aria-hidden="true" />}
            onClick={handleNotifications}
          >
            Enable Notifications
          </Button>
        }
      />

      <form className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]" onSubmit={handleSubmit}>
        <Card>
          <h2 className="text-lg font-black text-coffee-cream">Shop Settings</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <FormField label="Shop name">
              <input
                className="form-input"
                value={draft.shopName}
                onChange={(event) => setDraft({ ...draft, shopName: event.target.value })}
              />
            </FormField>
            <FormField label="Shop logo URL">
              <input
                className="form-input"
                value={draft.logoUrl}
                onChange={(event) => setDraft({ ...draft, logoUrl: event.target.value })}
              />
            </FormField>
            <FormField label="Working hours">
              <input
                className="form-input"
                value={draft.workingHours}
                onChange={(event) => setDraft({ ...draft, workingHours: event.target.value })}
              />
            </FormField>
            <FormField label="Prep time in minutes">
              <input
                className="form-input"
                min={1}
                type="number"
                value={draft.preparationTime}
                onChange={(event) => setDraft({ ...draft, preparationTime: Number(event.target.value) })}
              />
            </FormField>
            <FormField label="Tax percentage">
              <input
                className="form-input"
                min={0}
                step="0.1"
                type="number"
                value={draft.taxPercentage}
                onChange={(event) => setDraft({ ...draft, taxPercentage: Number(event.target.value) })}
              />
            </FormField>
            <FormField label="Currency">
              <select
                className="form-input"
                value={draft.currency}
                onChange={(event) => setDraft({ ...draft, currency: event.target.value })}
              >
                <option>$</option>
                <option>€</option>
                <option>£</option>
                <option>Rs</option>
              </select>
            </FormField>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-black text-coffee-cream">Admin Profile and Gateway</h2>
          <div className="mt-5 space-y-4">
            <FormField label="Admin name">
              <input
                className="form-input"
                value={draft.adminName}
                onChange={(event) => setDraft({ ...draft, adminName: event.target.value })}
              />
            </FormField>
            <FormField label="Admin email">
              <input
                className="form-input"
                type="email"
                value={draft.adminEmail}
                onChange={(event) => setDraft({ ...draft, adminEmail: event.target.value })}
              />
            </FormField>
            <FormField label="Payment gateway">
              <select
                className="form-input"
                value={draft.paymentGateway}
                onChange={(event) => setDraft({ ...draft, paymentGateway: event.target.value })}
              >
                <option>Stripe</option>
                <option>Firebase Extension</option>
                <option>Cash on Pickup</option>
                <option>Django API</option>
              </select>
            </FormField>
            <FormField label="Theme">
              <select
                className="form-input"
                value={draft.themeMode}
                onChange={(event) => setDraft({ ...draft, themeMode: event.target.value as ShopSettings['themeMode'] })}
              >
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </FormField>
            <label className="flex items-center gap-2 text-sm font-semibold text-coffee-cream/75">
              <input
                className="h-4 w-4 accent-coffee-gold"
                type="checkbox"
                checked={draft.notificationsEnabled}
                onChange={(event) => setDraft({ ...draft, notificationsEnabled: event.target.checked })}
              />
              Notifications enabled
            </label>
          </div>
        </Card>

        <div className="xl:col-span-2">
          <Button type="submit" icon={<Save className="h-4 w-4" aria-hidden="true" />}>
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
