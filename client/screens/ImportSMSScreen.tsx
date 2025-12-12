import React, { useState, useEffect, useMemo } from "react";
import { View, StyleSheet, TextInput, Pressable, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, CategoryColors } from "@/constants/theme";
import { useTransactionStore } from "@/stores/transactionStore";
import { ParsedTransaction, Transaction, Category } from "@/types/transaction";
import { parseSMSText } from "@/utils/smsParser";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface ParsedItem extends ParsedTransaction {
  id: string;
  selected: boolean;
}

function ParsedTransactionCard({
  item,
  onToggle,
}: {
  item: ParsedItem;
  onToggle: () => void;
}) {
  const { theme } = useTheme();

  if (!item.isValid) {
    return (
      <View style={[styles.parsedCard, styles.invalidCard, { backgroundColor: theme.warning + "15" }]}>
        <Feather name="alert-triangle" size={20} color={theme.warning} />
        <View style={styles.parsedCardContent}>
          <ThemedText type="caption" style={{ color: theme.warning }}>
            Could not parse this message
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }} numberOfLines={2}>
            {item.rawText}
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <Pressable
      style={[styles.parsedCard, { backgroundColor: theme.backgroundDefault }]}
      onPress={onToggle}
    >
      <View style={[styles.checkbox, item.selected && { backgroundColor: theme.primary }]}>
        {item.selected ? <Feather name="check" size={14} color="#FFF" /> : null}
      </View>
      <View style={styles.parsedCardContent}>
        <View style={styles.parsedCardHeader}>
          <ThemedText type="callout" style={{ fontWeight: "600" }}>
            {item.payee || "Unknown"}
          </ThemedText>
          <ThemedText
            type="headline"
            style={{ color: item.type === "debit" ? theme.debit : theme.credit }}
          >
            {item.type === "debit" ? "-" : "+"}{"\u20B9"}{item.amount?.toLocaleString("en-IN") || 0}
          </ThemedText>
        </View>
        <View style={styles.parsedCardMeta}>
          {item.bankName ? (
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              {item.bankName}
            </ThemedText>
          ) : null}
          {item.date ? (
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              {new Date(item.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
            </ThemedText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export default function ImportSMSScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { addMultipleTransactions } = useTransactionStore();

  const [smsText, setSmsText] = useState("");
  const [parsedItems, setParsedItems] = useState<ParsedItem[]>([]);

  const validSelectedCount = parsedItems.filter(item => item.isValid && item.selected).length;
  const canImport = validSelectedCount > 0;

  useEffect(() => {
    const timer = setTimeout(() => {
      if (smsText.trim()) {
        const messages = smsText.split("\n\n").filter(m => m.trim());
        const parsed = messages.map((msg, index) => ({
          ...parseSMSText(msg.trim()),
          id: `parsed-${index}-${Date.now()}`,
          selected: true,
        }));
        setParsedItems(parsed);
      } else {
        setParsedItems([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [smsText]);

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <HeaderButton onPress={() => navigation.goBack()}>
          <ThemedText type="body">Cancel</ThemedText>
        </HeaderButton>
      ),
      headerRight: () => (
        <HeaderButton onPress={handleImport} disabled={!canImport}>
          <ThemedText type="body" style={{ color: canImport ? theme.primary : theme.textSecondary }}>
            Import ({validSelectedCount})
          </ThemedText>
        </HeaderButton>
      ),
    });
  }, [navigation, canImport, validSelectedCount, theme]);

  const handleToggleItem = (id: string) => {
    setParsedItems(items =>
      items.map(item => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  };

  const handleImport = () => {
    const toImport = parsedItems
      .filter(item => item.isValid && item.selected)
      .map(item => ({
        amount: item.amount || 0,
        type: item.type || "debit",
        category: "other" as Category,
        payee: item.payee || "Unknown",
        date: item.date || new Date().toISOString().split("T")[0],
        bankName: item.bankName || undefined,
        accountMask: item.accountMask || undefined,
        rawText: item.rawText,
      }));

    addMultipleTransactions(toImport);
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <KeyboardAwareScrollViewCompat
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
          paddingHorizontal: Spacing.md,
        }}
      >
        <View style={[styles.infoCard, { backgroundColor: theme.info + "15" }]}>
          <Feather name="info" size={20} color={theme.info} />
          <ThemedText type="caption" style={{ flex: 1, color: theme.info }}>
            Copy SMS messages from your Messages app and paste them below. Separate multiple messages with a blank line.
          </ThemedText>
        </View>

        <View style={styles.section}>
          <ThemedText type="caption" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Paste SMS Messages
          </ThemedText>
          <View style={[styles.textAreaContainer, { backgroundColor: theme.backgroundDefault }]}>
            <TextInput
              style={[styles.textArea, { color: theme.text }]}
              value={smsText}
              onChangeText={setSmsText}
              placeholder="Paste your bank SMS messages here..."
              placeholderTextColor={theme.textSecondary}
              multiline
              textAlignVertical="top"
            />
          </View>
        </View>

        {parsedItems.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText type="caption" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                Parsed Transactions
              </ThemedText>
              <View style={[styles.countBadge, { backgroundColor: theme.primary }]}>
                <ThemedText style={{ color: "#FFF", fontSize: 12, fontWeight: "600" }}>
                  {parsedItems.filter(i => i.isValid).length}
                </ThemedText>
              </View>
            </View>
            {parsedItems.map(item => (
              <ParsedTransactionCard
                key={item.id}
                item={item}
                onToggle={() => handleToggleItem(item.id)}
              />
            ))}
          </View>
        ) : null}
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  sectionTitle: {
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  countBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.sm,
  },
  textAreaContainer: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  textArea: {
    fontSize: 16,
    minHeight: 120,
  },
  parsedCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  invalidCard: {
    borderWidth: 1,
    borderColor: "transparent",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#CCC",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  parsedCardContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  parsedCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  parsedCardMeta: {
    flexDirection: "row",
    gap: Spacing.md,
  },
});
