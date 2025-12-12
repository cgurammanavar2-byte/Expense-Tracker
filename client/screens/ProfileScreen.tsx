import React from "react";
import { View, ScrollView, StyleSheet, Pressable, Linking, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useTransactionStore } from "@/stores/transactionStore";

function UserCard() {
  const { theme } = useTheme();

  return (
    <View style={[styles.userCard, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
        <Feather name="user" size={32} color="#FFFFFF" />
      </View>
      <View style={styles.userInfo}>
        <ThemedText type="headline">Guest User</ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          Local Mode - Data stored on device
        </ThemedText>
      </View>
    </View>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  const { theme } = useTheme();

  return (
    <View style={styles.section}>
      <ThemedText type="caption" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {title}
      </ThemedText>
      <View style={[styles.sectionContent, { backgroundColor: theme.backgroundDefault }]}>
        {children}
      </View>
    </View>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  destructive,
  showChevron = true,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  showChevron?: boolean;
}) {
  const { theme } = useTheme();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.settingsRow,
        pressed && { opacity: 0.7 },
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.settingsIcon, { backgroundColor: destructive ? theme.debit + "20" : theme.primary + "20" }]}>
        <Feather name={icon} size={18} color={destructive ? theme.debit : theme.primary} />
      </View>
      <ThemedText type="callout" style={[{ flex: 1 }, destructive && { color: theme.debit }]}>
        {label}
      </ThemedText>
      {value ? (
        <ThemedText type="callout" style={{ color: theme.textSecondary }}>{value}</ThemedText>
      ) : null}
      {showChevron && onPress ? (
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      ) : null}
    </Pressable>
  );
}

function SettingsDivider() {
  const { theme } = useTheme();
  return <View style={[styles.divider, { backgroundColor: theme.border }]} />;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { transactions } = useTransactionStore();

  const totalTransactions = transactions.length;
  const totalSpent = transactions
    .filter(t => t.type === "debit")
    .reduce((sum, t) => sum + t.amount, 0);

  const handleExport = () => {
    const csvContent = [
      "Date,Payee,Category,Type,Amount,Notes",
      ...transactions.map(t =>
        `${t.date},${t.payee},${t.category},${t.type},${t.amount},${t.notes || ""}`
      ),
    ].join("\n");
    console.log("Export CSV:", csvContent);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.md,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <UserCard />

      <SettingsSection title="Preferences">
        <SettingsRow icon="globe" label="Currency" value="INR" />
        <SettingsDivider />
        <SettingsRow icon="moon" label="Theme" value="System" />
        <SettingsDivider />
        <SettingsRow icon="bell" label="Notifications" value="Off" />
      </SettingsSection>

      <SettingsSection title="Data">
        <SettingsRow
          icon="download"
          label="Export Transactions"
          onPress={handleExport}
        />
        <SettingsDivider />
        <SettingsRow icon="bar-chart-2" label="Total Transactions" value={totalTransactions.toString()} showChevron={false} />
        <SettingsDivider />
        <SettingsRow
          icon="dollar-sign"
          label="Total Spent"
          value={`\u20B9${totalSpent.toLocaleString("en-IN")}`}
          showChevron={false}
        />
      </SettingsSection>

      <SettingsSection title="About">
        <SettingsRow icon="info" label="Version" value="1.0.0" showChevron={false} />
        <SettingsDivider />
        <SettingsRow
          icon="file-text"
          label="Privacy Policy"
          onPress={() => {}}
        />
        <SettingsDivider />
        <SettingsRow
          icon="file-text"
          label="Terms of Service"
          onPress={() => {}}
        />
      </SettingsSection>

      <View style={styles.footer}>
        <ThemedText type="caption" style={{ color: theme.textSecondary, textAlign: "center" }}>
          Expense Tracker v1.0.0
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary, textAlign: "center" }}>
          Your data is stored locally on this device
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  userInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  sectionContent: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    gap: Spacing.md,
  },
  settingsIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: 1,
    marginLeft: 60,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
    gap: Spacing.xs,
  },
});
