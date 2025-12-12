import React from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors, CategoryColors } from "@/constants/theme";
import { useTransactionStore } from "@/stores/transactionStore";
import { CATEGORIES, Category } from "@/types/transaction";

function SummaryCard({ title, value, color }: { title: string; value: string; color: string }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}>
      <ThemedText type="caption" style={{ color: theme.textSecondary }}>{title}</ThemedText>
      <ThemedText type="h3" style={{ color }}>{value}</ThemedText>
    </View>
  );
}

function CategoryBar({ category, amount, total }: { category: Category; amount: number; total: number }) {
  const { theme } = useTheme();
  const categoryInfo = CATEGORIES.find(c => c.id === category);
  const percentage = total > 0 ? (amount / total) * 100 : 0;
  const color = CategoryColors[category];

  return (
    <View style={styles.categoryBarContainer}>
      <View style={styles.categoryBarHeader}>
        <View style={styles.categoryBarLabel}>
          <View style={[styles.categoryDot, { backgroundColor: color }]} />
          <ThemedText type="callout">{categoryInfo?.label || category}</ThemedText>
        </View>
        <ThemedText type="callout" style={{ fontWeight: "600" }}>
          {"\u20B9"}{amount.toLocaleString("en-IN")}
        </ThemedText>
      </View>
      <View style={[styles.categoryBarTrack, { backgroundColor: theme.backgroundSecondary }]}>
        <View style={[styles.categoryBarFill, { width: `${percentage}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { transactions } = useTransactionStore();

  const totalSpent = transactions
    .filter(t => t.type === "debit")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalReceived = transactions
    .filter(t => t.type === "credit")
    .reduce((sum, t) => sum + t.amount, 0);

  const avgDaily = transactions.length > 0 ? totalSpent / 30 : 0;

  const categoryTotals = transactions
    .filter(t => t.type === "debit")
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<Category, number>);

  const sortedCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6);

  const topPayees = transactions
    .filter(t => t.type === "debit")
    .reduce((acc, t) => {
      acc[t.payee] = (acc[t.payee] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const sortedPayees = Object.entries(topPayees)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.summaryRow}
      >
        <SummaryCard title="Total Spent" value={`\u20B9${totalSpent.toLocaleString("en-IN")}`} color={theme.debit} />
        <SummaryCard title="Total Received" value={`\u20B9${totalReceived.toLocaleString("en-IN")}`} color={theme.credit} />
        <SummaryCard title="Avg Daily" value={`\u20B9${Math.round(avgDaily).toLocaleString("en-IN")}`} color={theme.primary} />
      </ScrollView>

      <View style={styles.section}>
        <ThemedText type="headline" style={styles.sectionTitle}>Spending by Category</ThemedText>
        {sortedCategories.length > 0 ? (
          sortedCategories.map(([category, amount]) => (
            <CategoryBar
              key={category}
              category={category as Category}
              amount={amount}
              total={totalSpent}
            />
          ))
        ) : (
          <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="pie-chart" size={48} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
              No spending data yet
            </ThemedText>
            <ThemedText type="caption" style={{ color: theme.textSecondary, textAlign: "center" }}>
              Add transactions to see your spending breakdown
            </ThemedText>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <ThemedText type="headline" style={styles.sectionTitle}>Top Payees</ThemedText>
        {sortedPayees.length > 0 ? (
          sortedPayees.map(([payee, amount], index) => (
            <View key={payee} style={[styles.payeeRow, { backgroundColor: theme.backgroundDefault }]}>
              <View style={[styles.payeeRank, { backgroundColor: theme.primary }]}>
                <ThemedText style={{ color: "#FFF", fontWeight: "600", fontSize: 12 }}>
                  {index + 1}
                </ThemedText>
              </View>
              <ThemedText type="callout" style={{ flex: 1 }}>{payee}</ThemedText>
              <ThemedText type="callout" style={{ fontWeight: "600" }}>
                {"\u20B9"}{amount.toLocaleString("en-IN")}
              </ThemedText>
            </View>
          ))
        ) : (
          <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="users" size={48} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
              No payees yet
            </ThemedText>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  summaryCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    minWidth: 140,
    gap: Spacing.xs,
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  categoryBarContainer: {
    marginBottom: Spacing.md,
  },
  categoryBarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  categoryBarLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryBarTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  categoryBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  payeeRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  payeeRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
