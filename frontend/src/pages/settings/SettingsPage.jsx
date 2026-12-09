import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { ThemeSettings } from '../../components/theme/ThemeSettings.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { settingsService } from '../../services/settingsService.js';

export function SettingsPage() {
  const { user, isLibrarian, updateCurrentUser } = useAuth();

  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    contactNumber: user?.contactNumber || '',
    department: user?.department || '',
  });
  const [policy, setPolicy] = useState({
    libraryName: 'SmartLib Central University Library',
    borrowingPeriodDays: 14,
    maximumBooksPerStudent: 5,
    dailyFine: 5,
    gracePeriodDays: 0,
    reservationEnabled: true,
  });
  const [loadingPolicy, setLoadingPolicy] = useState(isLibrarian);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPolicy, setSavingPolicy] = useState(false);

  useEffect(() => {
    if (!isLibrarian) return;
    settingsService
      .getSettings()
      .then((res) => {
        if (res.data?.settings) {
          setPolicy(res.data.settings);
        }
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoadingPolicy(false));
  }, [isLibrarian]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateCurrentUser(profile);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePolicy = async (e) => {
    e.preventDefault();
    setSavingPolicy(true);
    try {
      const res = await settingsService.updateSettings({
        libraryName: policy.libraryName,
        borrowingPeriodDays: Number(policy.borrowingPeriodDays),
        maximumBooksPerStudent: Number(policy.maximumBooksPerStudent),
        dailyFine: Number(policy.dailyFine),
        gracePeriodDays: Number(policy.gracePeriodDays),
        reservationEnabled: Boolean(policy.reservationEnabled),
      });
      setPolicy(res.data.settings);
      toast.success('Library policy settings updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPolicy(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {isLibrarian ? 'Library Settings & Appearance' : 'Profile & Appearance'}
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {isLibrarian
            ? 'Customize your SmartLib theme, circulation policies, INR fine rates, and staff profile'
            : 'Customize your SmartLib theme and manage your student profile'}
        </p>
      </div>

      <ThemeSettings />

      {/* Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="space-y-4 rounded-2xl p-6 shadow-xs"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
        }}
      >
        <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Personal Profile
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              className="block text-sm font-medium"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Full Name
            </label>
            <input
              type="text"
              required
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {isLibrarian ? 'Employee ID' : 'Student ID'}
            </label>
            <input
              type="text"
              disabled
              value={user?.employeeId || user?.studentId || ''}
              className="mt-1 w-full rounded-xl border px-3 py-2 font-mono text-sm opacity-70"
              style={{ backgroundColor: 'var(--color-surface-secondary)' }}
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Department
            </label>
            <input
              type="text"
              value={profile.department}
              onChange={(e) => setProfile({ ...profile, department: e.target.value })}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Contact Number
            </label>
            <input
              type="text"
              value={profile.contactNumber}
              onChange={(e) => setProfile({ ...profile, contactNumber: e.target.value })}
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={savingProfile}
            className="bg-theme-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Librarian-Only Policy Settings */}
      {isLibrarian && (
        <form
          onSubmit={handleSavePolicy}
          className="space-y-4 rounded-2xl p-6 shadow-xs"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
          }}
        >
          <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Circulation & Fine Configuration
          </h2>

          {loadingPolicy ? (
            <LoadingSpinner label="Loading policy settings..." />
          ) : (
            <>
              <div>
                <label
                  className="block text-sm font-medium"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  Library Name
                </label>
                <input
                  type="text"
                  required
                  value={policy.libraryName}
                  onChange={(e) => setPolicy({ ...policy, libraryName: e.target.value })}
                  className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    className="block text-sm font-medium"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    Borrowing Period (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={policy.borrowingPeriodDays}
                    onChange={(e) =>
                      setPolicy({ ...policy, borrowingPeriodDays: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    className="block text-sm font-medium"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    Max Books Per Student
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={policy.maximumBooksPerStudent}
                    onChange={(e) =>
                      setPolicy({ ...policy, maximumBooksPerStudent: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    className="block text-sm font-medium"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    Daily Fine (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={policy.dailyFine}
                    onChange={(e) => setPolicy({ ...policy, dailyFine: e.target.value })}
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    className="block text-sm font-medium"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    Grace Period (Days)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={14}
                    value={policy.gracePeriodDays}
                    onChange={(e) => setPolicy({ ...policy, gracePeriodDays: e.target.value })}
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingPolicy}
                  className="bg-theme-sidebar inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
                >
                  <Save className="h-4 w-4" style={{ color: 'var(--color-sidebar-accent)' }} />
                  {savingPolicy ? 'Saving...' : 'Save Policy Settings'}
                </button>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  );
}
