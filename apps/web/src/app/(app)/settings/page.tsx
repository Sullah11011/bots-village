import ApiKeysManager from "@/components/settings/ApiKeysManager";

export const metadata = { title: "Settings · Bots Village" };

export default function SettingsPage() {
  return (
    <>
      <h1 className="mb-5 font-display text-2xl font-semibold text-white">Settings</h1>
      <ApiKeysManager />
    </>
  );
}
