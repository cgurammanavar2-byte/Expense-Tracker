import React, { useState } from "react";
import { ScrollView, View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, CategoryColors, CategoryIcons } from "@/constants/theme";
import { useTransactionStore } from "@/stores/transactionStore";
import { CATEGORIES, Category } from "@/types/transaction";

type TabType = "categories" | "payees";

function CategoryCard({ category, count, total }: { category: Category; count: number; total: number }) {
  const { theme } = useTheme();
  const categoryInfo = CATEGORIES.find(c => c.id === category);
  const color = CategoryColors[category];
  const iconName = CategoryIcons[category] as keyof typeof Feather.glyphMap;

  return (
    <View style={[styles.categoryCard, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.categoryIcon, { backgroundColor: color + "20" }]}>
        <Feather name={iconName} size={24} color={color} />
      </View>
      <ThemedText type="callout" style={{ fontWeight: "600" }} numberOfLines={1}>
        {categoryInfo?.label || category}
      </ThemedText>
      <ThemedText type="headline" style={{ color }}>
        {"\u20B9"}{total.toLocaleString("en-IN")}
      </ThemedText>
      <ThemedText type="caption" style={{ color: theme.textSecondary }}>
        {count} {count === 1 ? "transaction" : "transactions"}
      </ThemedText>
    </View>
  );
}

function PayeeRow({ name, category, lastDate, total }: { name: string; category: Category; lastDate: string; total: number }) {
  const { theme } = useTheme();
  const categoryInfo = CATEGORIES.find(c => c.id === category);
  const color = CategoryColors[category];

  return (
    <View style={[styles.payeeRow, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.payeeAvatar, { backgroundColor: color + "20" }]}>
        <ThemedText style={{ color, fontWeight: "600", fontSize: 16 }}>
          {name.charAt(0).toUpperCase()}
        </ThemedText>
      </View>
      <View style={styles.payeeInfo}>
        <ThemedText type="callout" style={{ fontWeight: "600" }}>{name}</ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          {categoryInfo?.label} - {new Date(lastDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
        </ThemedText>
      </View>
      <ThemedText type="callout" style={{ fontWeight: "600" }}>
        {"\u20B9"}{total.toLocaleString("en-IN")}
      </ThemedText>
    </View>
  );
}

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { transactions } = useTransactionStore();
  const [activeTab, setActiveTab] = useState<TabType>("categories");

  const categoryStats = CATEGORIES.map(cat => {
    const categoryTransactions = transactions.filter(t => t.category === cat.id && t.type === "debit");
    return {
      category: cat.id,
      count: categoryTransactions.length,
      total: categoryTransactions.reduce((sum, t) => sum + t.amount, 0),
    };
  }).filter(stat => stat.count > 0);

  const payeeStats = Object.entries(
    transactions
      .filter(t => t.type === "debit")
      .reduce((acc, t) => {
        if (!acc[t.payee]) {
          acc[t.payee] = { category: t.category, lastDate: t.date, total: 0 };
        }
        acc[t.payee].total += t.amount;
        if (new Date(t.date) > new Date(acc[t.payee].lastDate)) {
          acc[t.payee].lastDate = t.date;
        }
        return acc;
      }, {} as Record<string, { category: Category; lastDate: string; total: number }>)
  ).sort(([, a], [, b]) => b.total - a.total);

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
      <View style={[styles.tabBar, { backgroundColor: theme.backgroundDefault }]}>
        <Pressable
          style={[
            styles.tab,
            activeTab === "categories" && { backgroundColor: theme.primary },
          ]}
          onPress={() => setActiveTab("categories")}
        >
          <ThemedText
            type="callout"
            style={[
              { fontWeight: "600" },
              activeTab === "categories" && { color: "#FFF" },
            ]}
          >
            Categories
          </ThemedText>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            activeTab === "payees" && { backgroundColor: theme.primary },
          ]}
          onPress={() => setActiveTab("payees")}
        >
          <ThemedText
            type="callout"
            style={[
              { fontWeight: "600" },
              activeTab === "payees" && { color: "#FFF" },
            ]}
          >
            Payees
          </ThemedText>
        </Pressable>
      </View>

      {activeTab === "categories" ? (
        <View style={styles.categoryGrid}>
          {categoryStats.length > 0 ? (
            categoryStats.map(stat => (
              <CategoryCard
                key={stat.category}
                category={stat.category}
                count={stat.count}
                total={stat.total}
              />
            ))
          ) : (
            <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
              <Feather name="folder" size={48} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                No categories yet
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary, textAlign: "center" }}>
                Add transactions to see spending by category
              </ThemedText>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.payeeList}>
          {payeeStats.length > 0 ? (
            payeeStats.map(([name, stats]) => (
              <PayeeRow
                key={name}
                name={name}
                category={stats.category}
                lastDate={stats.lastDate}
                total={stats.total}
              />
            ))
          ) : (
            <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
              <Feather name="users" size={48} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                No payees yet
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary, textAlign: "center" }}>
                Add transactions to see your payees
              </ThemedText>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    borderRadius: BorderRadius.sm,
    padding: 4,
    marginBottom: Spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: "center",
    borderRadius: BorderRadius.xs,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryCard: {
    width: "48%",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  payeeList: {
    gap: Spacing.sm,
  },
  payeeRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  payeeAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  payeeInfo: {
    flex: 1,
    gap: 2,
  },
  emptyState: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
});
