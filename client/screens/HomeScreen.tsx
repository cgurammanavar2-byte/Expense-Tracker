import React, { useState, useMemo } from "react";
import { View, FlatList, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, CategoryColors, CategoryIcons } from "@/constants/theme";
import { useTransactionStore } from "@/stores/transactionStore";
import { Transaction, CATEGORIES } from "@/types/transaction";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function MonthlySummary({ spent, received }: { spent: number; received: number }) {
  const { theme } = useTheme();
  const balance = received - spent;

  return (
    <View style={[styles.summaryContainer, { backgroundColor: theme.backgroundDefault }]}>
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>Spent</ThemedText>
          <ThemedText type="headline" style={{ color: theme.debit }}>
            {"\u20B9"}{spent.toLocaleString("en-IN")}
          </ThemedText>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />
        <View style={styles.summaryItem}>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>Received</ThemedText>
          <ThemedText type="headline" style={{ color: theme.credit }}>
            {"\u20B9"}{received.toLocaleString("en-IN")}
          </ThemedText>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />
        <View style={styles.summaryItem}>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>Balance</ThemedText>
          <ThemedText type="headline" style={{ color: balance >= 0 ? theme.credit : theme.debit }}>
            {"\u20B9"}{Math.abs(balance).toLocaleString("en-IN")}
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

function TransactionCard({ transaction, onPress }: { transaction: Transaction; onPress: () => void }) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  const categoryInfo = CATEGORIES.find(c => c.id === transaction.category);
  const color = CategoryColors[transaction.category];
  const iconName = CategoryIcons[transaction.category] as keyof typeof Feather.glyphMap;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.transactionCard, { backgroundColor: theme.backgroundDefault }, animatedStyle]}
    >
      <View style={[styles.transactionIcon, { backgroundColor: color + "20" }]}>
        <Feather name={iconName} size={20} color={color} />
      </View>
      <View style={styles.transactionInfo}>
        <ThemedText type="callout" style={{ fontWeight: "600" }} numberOfLines={1}>
          {transaction.payee}
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          {categoryInfo?.label}
        </ThemedText>
      </View>
      <View style={styles.transactionAmount}>
        <ThemedText
          type="headline"
          style={{ color: transaction.type === "debit" ? theme.debit : theme.credit }}
        >
          {transaction.type === "debit" ? "-" : "+"}{"\u20B9"}{transaction.amount.toLocaleString("en-IN")}
        </ThemedText>
        <ThemedText type="caption" style={{ color: theme.textSecondary }}>
          {new Date(transaction.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
        </ThemedText>
      </View>
      <Feather name="chevron-right" size={20} color={theme.textSecondary} />
    </AnimatedPressable>
  );
}

function FAB({ onPress }: { onPress: () => void }) {
  const { theme } = useTheme();
  const tabBarHeight = useBottomTabBarHeight();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.fab,
        { backgroundColor: theme.primary, bottom: tabBarHeight + Spacing.md },
        animatedStyle,
      ]}
    >
      <Feather name="plus" size={24} color="#FFFFFF" />
    </AnimatedPressable>
  );
}

function FABMenu({ visible, onClose, onAddManual, onImportSMS }: {
  visible: boolean;
  onClose: () => void;
  onAddManual: () => void;
  onImportSMS: () => void;
}) {
  const { theme } = useTheme();
  const tabBarHeight = useBottomTabBarHeight();

  if (!visible) return null;

  return (
    <>
      <Pressable style={styles.fabOverlay} onPress={onClose} />
      <View style={[styles.fabMenu, { backgroundColor: theme.backgroundDefault, bottom: tabBarHeight + 80 }]}>
        <Pressable style={styles.fabMenuItem} onPress={onAddManual}>
          <View style={[styles.fabMenuIcon, { backgroundColor: theme.primary + "20" }]}>
            <Feather name="edit-3" size={20} color={theme.primary} />
          </View>
          <ThemedText type="callout" style={{ fontWeight: "500" }}>Add Manually</ThemedText>
        </Pressable>
        <View style={[styles.fabMenuDivider, { backgroundColor: theme.border }]} />
        <Pressable style={styles.fabMenuItem} onPress={onImportSMS}>
          <View style={[styles.fabMenuIcon, { backgroundColor: theme.info + "20" }]}>
            <Feather name="message-square" size={20} color={theme.info} />
          </View>
          <ThemedText type="callout" style={{ fontWeight: "500" }}>Import from SMS</ThemedText>
        </Pressable>
      </View>
    </>
  );
}

function EmptyState({ onAddPress }: { onAddPress: () => void }) {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="inbox" size={48} color={theme.textSecondary} />
      </View>
      <ThemedText type="headline" style={{ marginTop: Spacing.lg }}>
        No transactions yet
      </ThemedText>
      <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm }}>
        Add your first transaction or import from SMS to get started
      </ThemedText>
      <Pressable
        style={[styles.emptyButton, { backgroundColor: theme.primary }]}
        onPress={onAddPress}
      >
        <Feather name="plus" size={20} color="#FFFFFF" />
        <ThemedText style={{ color: "#FFFFFF", fontWeight: "600" }}>Add Transaction</ThemedText>
      </Pressable>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { transactions } = useTransactionStore();
  const [fabMenuVisible, setFabMenuVisible] = useState(false);

  const { spent, received } = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyTransactions = transactions.filter(t => new Date(t.date) >= startOfMonth);

    return {
      spent: monthlyTransactions.filter(t => t.type === "debit").reduce((sum, t) => sum + t.amount, 0),
      received: monthlyTransactions.filter(t => t.type === "credit").reduce((sum, t) => sum + t.amount, 0),
    };
  }, [transactions]);

  const groupedTransactions = useMemo(() => {
    const groups: { date: string; transactions: Transaction[] }[] = [];
    const sorted = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    sorted.forEach(transaction => {
      const dateKey = new Date(transaction.date).toDateString();
      const existingGroup = groups.find(g => g.date === dateKey);
      if (existingGroup) {
        existingGroup.transactions.push(transaction);
      } else {
        groups.push({ date: dateKey, transactions: [transaction] });
      }
    });

    return groups;
  }, [transactions]);

  const handleTransactionPress = (transaction: Transaction) => {
    navigation.navigate("TransactionDetail", { transaction });
  };

  const handleAddManual = () => {
    setFabMenuVisible(false);
    navigation.navigate("AddTransaction");
  };

  const handleImportSMS = () => {
    setFabMenuVisible(false);
    navigation.navigate("ImportSMS");
  };

  const renderItem = ({ item }: { item: { date: string; transactions: Transaction[] } }) => {
    const dateObj = new Date(item.date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let dateLabel: string;
    if (dateObj.toDateString() === today.toDateString()) {
      dateLabel = "Today";
    } else if (dateObj.toDateString() === yesterday.toDateString()) {
      dateLabel = "Yesterday";
    } else {
      dateLabel = dateObj.toLocaleDateString("en-IN", { weekday: "long", month: "short", day: "numeric" });
    }

    return (
      <View style={styles.dateGroup}>
        <ThemedText type="caption" style={[styles.dateHeader, { color: theme.textSecondary }]}>
          {dateLabel}
        </ThemedText>
        {item.transactions.map(transaction => (
          <TransactionCard
            key={transaction.id}
            transaction={transaction}
            onPress={() => handleTransactionPress(transaction)}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.fabSize + Spacing.xl,
          paddingHorizontal: Spacing.md,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={groupedTransactions}
        keyExtractor={item => item.date}
        renderItem={renderItem}
        ListHeaderComponent={
          transactions.length > 0 ? <MonthlySummary spent={spent} received={received} /> : null
        }
        ListEmptyComponent={<EmptyState onAddPress={handleAddManual} />}
      />
      <FABMenu
        visible={fabMenuVisible}
        onClose={() => setFabMenuVisible(false)}
        onAddManual={handleAddManual}
        onImportSMS={handleImportSMS}
      />
      <FAB onPress={() => setFabMenuVisible(!fabMenuVisible)} />
    </View>
  );
}

const styles = StyleSheet.create({
  summaryContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
    gap: Spacing.xs,
  },
  summaryDivider: {
    width: 1,
    height: 40,
  },
  dateGroup: {
    marginBottom: Spacing.md,
  },
  dateHeader: {
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  transactionInfo: {
    flex: 1,
    gap: 2,
  },
  transactionAmount: {
    alignItems: "flex-end",
    gap: 2,
  },
  fab: {
    position: "absolute",
    right: Spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  fabOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  fabMenu: {
    position: "absolute",
    right: Spacing.md,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  fabMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    gap: Spacing.md,
    minWidth: 180,
  },
  fabMenuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  fabMenuDivider: {
    height: 1,
    marginHorizontal: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.lg,
  },
});
