import React from "react";
import { Check as CheckIcon, Star } from "lucide-react-native";
import { ScrollView, View, Text, Pressable, TextInput } from "@/tw";
import Combobox from "@/components/ui/combobox";
import { LANGUAGES, SERVICE_PRICE_TYPES } from "@/utils/data";
import type { ExploreFiltersApi } from "./use-explore-filters";

const MIN_RATING_OPTIONS = [
  { value: 4.5, label: "4.5+" },
  { value: 4, label: "4.0+" },
  { value: 3, label: "3.0+" },
];

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <View className="border-t border-ink/10 py-4">
    <Text className="font-sans-bold text-xs uppercase tracking-wide text-ink/50">
      {title}
    </Text>
    <View className="mt-3">{children}</View>
  </View>
);

const CheckRow: React.FC<{
  label: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ label, checked, onToggle }) => (
  <Pressable
    onPress={onToggle}
    accessibilityRole="checkbox"
    accessibilityState={{ checked }}
    accessibilityLabel={label}
    className="flex-row items-center gap-2.5 py-1.5 active:opacity-70"
  >
    <View
      className={`h-5 w-5 items-center justify-center rounded-md border ${
        checked ? "border-coral bg-coral" : "border-ink/30 bg-white"
      }`}
    >
      {checked && <CheckIcon color="#ffffff" size={14} strokeWidth={3} />}
    </View>
    <Text className="font-sans text-base text-ink">{label}</Text>
  </Pressable>
);

interface Props {
  filters: ExploreFiltersApi;
}

/** Contenido del panel de filtros (se muestra dentro de un Modal). */
const ExploreFilters: React.FC<Props> = ({ filters }) => {
  const hasSpecialty =
    !!filters.workUuid &&
    (filters.selectAttrs.length > 0 ||
      filters.numberAttrs.length > 0 ||
      filters.booleanAttrs.length > 0);

  return (
    <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
      {/* Oficio */}
      <Combobox
        label="Oficio"
        options={filters.workOptions}
        value={filters.workUuid}
        onChange={(value) => filters.onWorkChange(value as string)}
        placeholder="Todos los oficios"
      />

      <Section title="Verificación">
        <CheckRow
          label="Solo verificados"
          checked={filters.verifiedOnly}
          onToggle={() => filters.setVerifiedOnly(!filters.verifiedOnly)}
        />
      </Section>

      <Section title="Calificación">
        <View className="gap-1">
          {MIN_RATING_OPTIONS.map((ratingOption) => (
            <Pressable
              key={ratingOption.value}
              onPress={() => filters.setMinRating(ratingOption.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: filters.minRating === ratingOption.value }}
              accessibilityLabel={`${ratingOption.label} estrellas`}
              className="flex-row items-center gap-2.5 py-1.5 active:opacity-70"
            >
              <View
                className={`h-5 w-5 items-center justify-center rounded-full border ${
                  filters.minRating === ratingOption.value ? "border-coral" : "border-ink/30"
                }`}
              >
                {filters.minRating === ratingOption.value && (
                  <View className="h-2.5 w-2.5 rounded-full bg-coral" />
                )}
              </View>
              <View className="flex-row items-center gap-1">
                <Star color="#ff6a4c" fill="#ff6a4c" size={14} />
                <Text className="font-sans text-base text-ink">{ratingOption.label}</Text>
              </View>
            </Pressable>
          ))}
          {filters.minRating > 0 && (
            <Pressable onPress={() => filters.setMinRating(0)} className="py-1">
              <Text className="font-sans text-sm text-ink/50">Cualquiera</Text>
            </Pressable>
          )}
        </View>
      </Section>

      <Section title="Precio (C$)">
        <View className="flex-row items-center gap-2">
          <TextInput
            keyboardType="numeric"
            placeholder="Mín"
            placeholderTextColor="#1e1b2e66"
            value={filters.minPrice}
            onChangeText={filters.setMinPrice}
            className="flex-1 rounded-xl border border-ink/20 bg-white px-3 py-2 font-sans text-base text-ink"
          />
          <Text className="text-ink/40">–</Text>
          <TextInput
            keyboardType="numeric"
            placeholder="Máx"
            placeholderTextColor="#1e1b2e66"
            value={filters.maxPrice}
            onChangeText={filters.setMaxPrice}
            className="flex-1 rounded-xl border border-ink/20 bg-white px-3 py-2 font-sans text-base text-ink"
          />
        </View>
        <View className="mt-3">
          {SERVICE_PRICE_TYPES.map((priceType) => (
            <CheckRow
              key={priceType.value}
              label={priceType.label}
              checked={filters.priceTypes.includes(priceType.value)}
              onToggle={() => filters.togglePriceType(priceType.value)}
            />
          ))}
        </View>
      </Section>

      <Section title="Ubicación">
        <Combobox
          label="Departamento"
          hideLabel
          options={filters.cityOptions}
          value={filters.cityUuid}
          onChange={(value) => filters.onCityChange(value as string)}
          placeholder="Todo el país"
        />
        {filters.cityUuid ? (
          <View className="mt-2">
            <Combobox
              label="Municipio"
              hideLabel
              options={filters.municipalityOptions}
              value={filters.municipalityUuid}
              onChange={(value) => filters.setMunicipalityUuid(value as string)}
              placeholder="Todos los municipios"
            />
          </View>
        ) : null}
      </Section>

      <Section title="Idiomas">
        <CheckRow
          label="Bilingüe"
          checked={filters.bilingual}
          onToggle={() => filters.setBilingual(!filters.bilingual)}
        />
        <View className="mt-2">
          <Combobox
            label="Idiomas"
            hideLabel
            isMulti
            options={LANGUAGES}
            value={filters.languages}
            onChange={(value) => filters.setLanguages(value as string[])}
            placeholder="Cualquier idioma"
          />
        </View>
      </Section>

      <Section title="Atención">
        <CheckRow
          label="Atiende emergencias"
          checked={filters.handlesEmergencies}
          onToggle={() => filters.setHandlesEmergencies(!filters.handlesEmergencies)}
        />
      </Section>

      {hasSpecialty && (
        <Section title="Especialidad">
          <View className="gap-4">
            {filters.selectAttrs.map((attribute) => (
              <View key={attribute.key}>
                <Text className="font-sans-medium text-xs text-ink/60">
                  {attribute.label}
                </Text>
                <View className="mt-2 flex-row flex-wrap gap-1.5">
                  {(attribute.options ?? []).map((option) => {
                    const isActive = (filters.facets[attribute.key] ?? []).includes(option.value);
                    return (
                      <Pressable
                        key={option.value}
                        onPress={() => filters.toggleFacet(attribute.key, option.value)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: isActive }}
                        className={`rounded-full border px-3 py-1.5 ${
                          isActive
                            ? "border-ink bg-ink"
                            : "border-ink/20 bg-white"
                        }`}
                      >
                        <Text
                          className={`font-sans-medium text-xs ${
                            isActive ? "text-white" : "text-ink"
                          }`}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}

            {filters.numberAttrs.map((attribute) => (
              <View key={attribute.key}>
                <Text className="font-sans-medium text-xs text-ink/60">
                  {attribute.label}
                  {attribute.unit ? ` (mín. ${attribute.unit})` : ""}
                </Text>
                <TextInput
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#1e1b2e66"
                  value={filters.numericValues[attribute.key] ?? ""}
                  onChangeText={(text) => filters.setNumericValue(attribute.key, text)}
                  className="mt-1.5 rounded-xl border border-ink/20 bg-white px-3 py-2 font-sans text-base text-ink"
                />
              </View>
            ))}

            {filters.booleanAttrs.map((attribute) => (
              <CheckRow
                key={attribute.key}
                label={attribute.label}
                checked={!!filters.booleanValues[attribute.key]}
                onToggle={() => filters.setBooleanValue(attribute.key, !filters.booleanValues[attribute.key])}
              />
            ))}
          </View>
        </Section>
      )}
    </ScrollView>
  );
};

export default ExploreFilters;
