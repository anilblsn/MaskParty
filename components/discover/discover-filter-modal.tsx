import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import {
  DEFAULT_DISCOVER_FILTERS,
  DISCOVER_MOODS,
  type DiscoverFilters,
  toggleFilterValue,
} from '@/constants/discover-filters';
import { IDENTITY_OPTIONS, type IdentityId } from '@/constants/identity';
import { Palette } from '@/constants/theme';

type DiscoverFilterModalProps = {
  visible: boolean;
  filters: DiscoverFilters;
  onClose: () => void;
  onApply: (filters: DiscoverFilters) => void;
};

export function DiscoverFilterModal({
  visible,
  filters,
  onClose,
  onApply,
}: DiscoverFilterModalProps) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(filters);

  useEffect(() => {
    if (visible) {
      setDraft(filters);
    }
  }, [visible, filters]);

  const toggleIdentity = (id: IdentityId) => {
    setDraft((current) => ({
      ...current,
      identities: toggleFilterValue(current.identities, id),
    }));
  };

  const toggleInterestedIn = (id: IdentityId) => {
    setDraft((current) => ({
      ...current,
      interestedIn: toggleFilterValue(current.interestedIn, id),
    }));
  };

  const toggleMood = (mood: string) => {
    setDraft((current) => ({
      ...current,
      moods: toggleFilterValue(current.moods, mood),
    }));
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handleRow}>
            <View style={styles.handle} />
            <Pressable onPress={onClose} hitSlop={12} style={styles.closeButton}>
              <Ionicons name="close" size={22} color={Palette.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Filtrele</Text>
            <Text style={styles.subtitle}>Anonim profilleri tercihlerine göre daralt</Text>

            <FilterSection title="Kimlik">
              <View style={styles.chipRow}>
                {IDENTITY_OPTIONS.map((option) => (
                  <FilterChip
                    key={option.id}
                    label={option.label}
                    selected={draft.identities.includes(option.id)}
                    onPress={() => toggleIdentity(option.id)}
                  />
                ))}
              </View>
            </FilterSection>

            <FilterSection title="Kiminle ilgileniyor">
              <View style={styles.chipRow}>
                {IDENTITY_OPTIONS.map((option) => (
                  <FilterChip
                    key={option.id}
                    label={option.label}
                    selected={draft.interestedIn.includes(option.id)}
                    onPress={() => toggleInterestedIn(option.id)}
                  />
                ))}
              </View>
            </FilterSection>

            <FilterSection title="Ruh hali">
              <View style={styles.chipRow}>
                {DISCOVER_MOODS.map((mood) => (
                  <FilterChip
                    key={mood}
                    label={mood}
                    selected={draft.moods.includes(mood)}
                    onPress={() => toggleMood(mood)}
                  />
                ))}
              </View>
            </FilterSection>

            <Pressable
              style={[styles.onlineRow, draft.onlineOnly && styles.onlineRowActive]}
              onPress={() =>
                setDraft((current) => ({ ...current, onlineOnly: !current.onlineOnly }))
              }>
              <View style={styles.onlineInfo}>
                <Ionicons
                  name="radio-button-on"
                  size={18}
                  color={draft.onlineOnly ? Palette.accent : Palette.textSecondary}
                />
                <Text style={styles.onlineText}>Sadece çevrimiçi</Text>
              </View>
              <View style={[styles.checkbox, draft.onlineOnly && styles.checkboxActive]}>
                {draft.onlineOnly ? (
                  <Ionicons name="checkmark" size={14} color={Palette.text} />
                ) : null}
              </View>
            </Pressable>

            <View style={styles.actions}>
              <Button
                title="Sıfırla"
                variant="secondary"
                onPress={() => setDraft(DEFAULT_DISCOVER_FILTERS)}
                style={styles.resetButton}
              />
              <Button
                title="Uygula"
                onPress={() => onApply(draft)}
                style={styles.applyButton}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.chip, selected && styles.chipSelected]} onPress={onPress}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  sheet: {
    backgroundColor: Palette.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: Palette.border,
    borderBottomWidth: 0,
    maxHeight: '88%',
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.border,
    marginBottom: 8,
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 8,
    gap: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Palette.text,
  },
  subtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    marginTop: -8,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.text,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surfaceElevated,
  },
  chipSelected: {
    borderColor: Palette.accent,
    backgroundColor: Palette.accentMuted,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  chipTextSelected: {
    color: Palette.text,
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.border,
    backgroundColor: Palette.surfaceElevated,
  },
  onlineRowActive: {
    borderColor: Palette.accent,
    backgroundColor: Palette.accentMuted,
  },
  onlineInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  onlineText: {
    fontSize: 15,
    fontWeight: '600',
    color: Palette.text,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: Palette.accent,
    borderColor: Palette.accent,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  resetButton: {
    flex: 1,
  },
  applyButton: {
    flex: 1.4,
  },
});
