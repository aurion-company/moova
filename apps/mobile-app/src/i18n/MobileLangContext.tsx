import React, { createContext, useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  LANG_OPTIONS,
  MOBILE_I18N,
  translateDynamicText,
  type LangCode,
  type MobileTranslations,
} from '@moova/i18n';

interface MobileLangContextValue {
  lang: LangCode;
  setLang: (next: LangCode) => void;
  t: MobileTranslations;
  tr: (text: string | null | undefined) => string;
}

const MobileLangContext = createContext<MobileLangContextValue>({
  lang: 'pt-BR',
  setLang: () => {},
  t: MOBILE_I18N['pt-BR'],
  tr: (text) => text ?? '',
});

export function MobileLangProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lang, setLang] = useState<LangCode>('pt-BR');

  const value = useMemo<MobileLangContextValue>(
    () => ({
      lang,
      setLang,
      t: MOBILE_I18N[lang],
      tr: (text) => translateDynamicText(text, lang),
    }),
    [lang]
  );

  return (
    <MobileLangContext.Provider value={value}>
      {children}
    </MobileLangContext.Provider>
  );
}

export function useMobileLang(): MobileLangContextValue {
  return useContext(MobileLangContext);
}

export function MobileLangSwitcher() {
  const { lang, setLang } = useMobileLang();

  return (
    <View style={styles.pill}>
      {LANG_OPTIONS.map((opt) => {
        const active = opt.code === lang;
        return (
          <Pressable
            key={opt.code}
            onPress={() => setLang(opt.code)}
            style={[styles.btn, active && styles.btnActive]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {opt.flag} {opt.shortLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 3,
    gap: 2,
  },
  btn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  btnActive: {
    backgroundColor: '#7C3AED',
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: '#A1A1AA',
  },
  labelActive: {
    color: '#FFFFFF',
  },
});
