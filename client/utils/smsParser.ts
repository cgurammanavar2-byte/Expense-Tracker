import { ParsedTransaction, TransactionType } from "@/types/transaction";

const AMOUNT_REGEX = /(?:Rs\.?|INR|₹)\s?([0-9,]+(?:\.[0-9]{1,2})?)/i;
const DEBIT_KEYWORDS = /\b(debit(?:ed)?|payment|paid|spent|withdrawn|purchase|txn\.?|charged)\b/i;
const CREDIT_KEYWORDS = /\b(credit(?:ed)?|deposited|cashback|refund|received)\b/i;
const ACCOUNT_MASK_REGEX = /(?:A\/c|a\/c|Acct|account|a\/c\s?no)[^\d]*([Xx#*]{2,}\d{3,4}|\d{4})/i;
const BALANCE_REGEX = /(?:Avl\.?\s?Bal|Available\s?Balance|Balance)[:\s]*(?:Rs\.?|INR|₹)\s?([0-9,]+(?:\.[0-9]{1,2})?)/i;

const DATE_PATTERNS = [
  /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/,
  /(\d{1,2}[-]\w{3}[-]\d{2,4})/,
  /(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})/,
];

const BANK_PATTERNS: Record<string, RegExp> = {
  "HDFC Bank": /HDFC/i,
  "ICICI Bank": /ICICI/i,
  "SBI": /\bSBI\b/i,
  "Axis Bank": /AXIS/i,
  "Kotak": /KOTAK/i,
  "PNB": /\bPNB\b/i,
  "AMEX": /\bAMEX\b/i,
  "Paytm": /PAYTM/i,
  "PhonePe": /PHONEPE/i,
  "Google Pay": /GOOGLE\s?PAY/i,
  "BHIM UPI": /BHIM\s?UPI/i,
  "PayU": /PAYU/i,
};

const PAYEE_PATTERNS = [
  /(?:to|at|merchant|via|paid\s?to)\s+['"]?([A-Z][A-Za-z0-9\s]+?)(?:[.\s]|$)/i,
  /(?:by|from)\s+([A-Z][A-Za-z0-9\s]+?)(?:\s+on|\s+via|$)/i,
];

function parseAmount(text: string): number | null {
  const match = text.match(AMOUNT_REGEX);
  if (match) {
    return parseFloat(match[1].replace(/,/g, ""));
  }
  return null;
}

function parseTransactionType(text: string): TransactionType | null {
  if (DEBIT_KEYWORDS.test(text)) {
    return "debit";
  }
  if (CREDIT_KEYWORDS.test(text)) {
    return "credit";
  }
  return null;
}

function parseAccountMask(text: string): string | null {
  const match = text.match(ACCOUNT_MASK_REGEX);
  return match ? match[1] : null;
}

function parseBalance(text: string): number | null {
  const match = text.match(BALANCE_REGEX);
  if (match) {
    return parseFloat(match[1].replace(/,/g, ""));
  }
  return null;
}

function parseDate(text: string): string | null {
  for (const pattern of DATE_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const dateStr = match[1];
      let parsed: Date | null = null;

      if (/\d{4}[-\/]\d{1,2}[-\/]\d{1,2}/.test(dateStr)) {
        parsed = new Date(dateStr);
      } else if (/\d{1,2}[-]\w{3}[-]\d{2,4}/.test(dateStr)) {
        const parts = dateStr.split("-");
        const monthMap: Record<string, number> = {
          jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
          jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
        };
        const month = monthMap[parts[1].toLowerCase()];
        const year = parts[2].length === 2 ? 2000 + parseInt(parts[2]) : parseInt(parts[2]);
        parsed = new Date(year, month, parseInt(parts[0]));
      } else if (/\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}/.test(dateStr)) {
        const parts = dateStr.split(/[-\/]/);
        const year = parts[2].length === 2 ? 2000 + parseInt(parts[2]) : parseInt(parts[2]);
        parsed = new Date(year, parseInt(parts[1]) - 1, parseInt(parts[0]));
      }

      if (parsed && !isNaN(parsed.getTime())) {
        return parsed.toISOString().split("T")[0];
      }
    }
  }
  return new Date().toISOString().split("T")[0];
}

function parseBankName(text: string): string | null {
  for (const [bankName, pattern] of Object.entries(BANK_PATTERNS)) {
    if (pattern.test(text)) {
      return bankName;
    }
  }
  return null;
}

function parsePayee(text: string): string | null {
  for (const pattern of PAYEE_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const payee = match[1].trim();
      if (payee.length > 2 && payee.length < 50) {
        return payee;
      }
    }
  }
  
  const words = text.split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const word = words[i].toLowerCase();
    if (["to", "at", "merchant", "via"].includes(word) && words[i + 1]) {
      const potentialPayee = words.slice(i + 1, i + 4).join(" ");
      const cleaned = potentialPayee.replace(/[^a-zA-Z0-9\s]/g, "").trim();
      if (cleaned.length > 2) {
        return cleaned;
      }
    }
  }
  
  return null;
}

export function parseSMSText(text: string): ParsedTransaction {
  const amount = parseAmount(text);
  const type = parseTransactionType(text);
  const accountMask = parseAccountMask(text);
  const balance = parseBalance(text);
  const date = parseDate(text);
  const bankName = parseBankName(text);
  const payee = parsePayee(text);

  const isValid = amount !== null && type !== null;

  return {
    amount,
    type,
    payee,
    date,
    bankName,
    accountMask,
    balance,
    rawText: text,
    isValid,
  };
}
