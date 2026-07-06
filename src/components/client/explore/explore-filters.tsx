import React from "react";
import { Check as CheckIcon, Star } from "lucide-react-native";
import { ScrollView, View, Text, Pressable, TextInput } from "@/tw";
import Combobox from "@/components/ui/combobox";
import { LANGUAGES, SERVICE_PRICE_TYPES } from "@/utils/data";
import type { ExploreFiltersApi } from "./use-explore-filters";

const RATINGS = [
  { value: 4.5, label: "4.5+" },
  { value: 4, label: "4.0+" },
  { value: 3, label: "3.0+" },
];

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <View className="border-t border-ink/10 py-4">
    <Text className="font-sans text-xs font-bold uppercase tracking-wide text-ink/50">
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
  f: ExploreFiltersApi;
}

/** Contenido del panel de filtros (se muestra dentro de un Modal). */
const ExploreFilters: React.FC<Props> = ({ f }) => {
  const hasSpecialty =
    !!f.workUuid &&
    (f.selectAttrs.length > 0 ||
      f.numberAttrs.length > 0 ||
      f.boolAttrs.length > 0);

  return (
    <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
      {/* Oficio */}
      <Combobox
        label="Oficio"
        options={f.workOptions}
        value={f.workUuid}
        onChange={(v) => f.onWorkChange(v as string)}
        placeholder="Todos los oficios"
      />

      <Section title="Verificación">
        <CheckRow
          label="Solo verificados"
          checked={f.verifiedOnly}
          onToggle={() => f.setVerifiedOnly(!f.verifiedOnly)}
        />
      </Section>

      <Section title="Calificación">
        <View className="gap-1">
          {RATINGS.map((r) => (
            <Pressable
              key={r.value}
              onPress={() => f.setMinRating(r.value)}
              className="flex-row items-center gap-2.5 py-1.5 active:opacity-70"
            >
              <View
                className={`h-5 w-5 items-center justify-center rounded-full border ${
                  f.minRating === r.value ? "border-coral" : "border-ink/30"
                }`}
              >
                {f.minRating === r.value && (
                  <View className="h-2.5 w-2.5 rounded-full bg-coral" />
                )}
              </View>
              <View className="flex-row items-center gap-1">
                <Star color="#ff6a4c" fill="#ff6a4c" size={14} />
                <Text className="font-sans text-base text-ink">{r.label}</Text>
              </View>
            </Pressable>
          ))}
          {f.minRating > 0 && (
            <Pressable onPress={() => f.setMinRating(0)} className="py-1">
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
            value={f.minPrice}
            onChangeText={f.setMinPrice}
            className="flex-1 rounded-xl border border-ink/20 bg-white px-3 py-2 font-sans text-base text-ink"
          />
          <Text className="text-ink/40">–</Text>
          <TextInput
            keyboardType="numeric"
            placeholder="Máx"
            placeholderTextColor="#1e1b2e66"
            value={f.maxPrice}
            onChangeText={f.setMaxPrice}
            className="flex-1 rounded-xl border border-ink/20 bg-white px-3 py-2 font-sans text-base text-ink"
          />
        </View>
        <View className="mt-3">
          {SERVICE_PRICE_TYPES.map((pt) => (
            <CheckRow
              key={pt.value}
              label={pt.label}
              checked={f.priceTypes.includes(pt.value)}
              onToggle={() => f.togglePriceType(pt.value)}
            />
          ))}
        </View>
      </Section>

      <Section title="Ubicación">
        <Combobox
          label="Departamento"
          hideLabel
          options={f.cityOptions}
          value={f.cityUuid}
          onChange={(v) => f.onCityChange(v as string)}
          placeholder="Todo el país"
        />
        {f.cityUuid ? (
          <View className="mt-2">
            <Combobox
              label="Municipio"
              hideLabel
              options={f.muniOptions}
              value={f.municipalityUuid}
              onChange={(v) => f.setMunicipalityUuid(v as string)}
              placeholder="Todos los municipios"
            />
          </View>
        ) : null}
      </Section>

      <Section title="Idiomas">
        <CheckRow
          label="Bilingüe"
          checked={f.bilingual}
          onToggle={() => f.setBilingual(!f.bilingual)}
        />
        <View className="mt-2">
          <Combobox
            label="Idiomas"
            hideLabel
            isMulti
            options={LANGUAGES}
            value={f.languages}
            onChange={(v) => f.setLanguages(v as string[])}
            placeholder="Cualquier idioma"
          />
        </View>
      </Section>

      <Section title="Atención">
        <CheckRow
          label="Atiende emergencias"
          checked={f.handlesEmergencies}
          onToggle={() => f.setHandlesEmergencies(!f.handlesEmergencies)}
        />
      </Section>

      {hasSpecialty && (
        <Section title="Especialidad">
          <View className="gap-4">
            {f.selectAttrs.map((attr) => (
              <View key={attr.key}>
                <Text className="font-sans text-xs font-medium text-ink/60">
                  {attr.label}
                </Text>
                <View className="mt-2 flex-row flex-wrap gap-1.5">
                  {(attr.options ?? []).map((o) => {
                    const active = (f.facets[attr.key] ?? []).includes(o.value);
                    return (
                      <Pressable
                        key={o.value}
                        onPress={() => f.toggleFacet(attr.key, o.value)}
                        className={`rounded-full border px-3 py-1.5 ${
                          active
                            ? "border-ink bg-ink"
                            : "border-ink/20 bg-white"
                        }`}
                      >
                        <Text
                          className={`font-sans text-xs font-medium ${
                            active ? "text-white" : "text-ink"
                          }`}
                        >
                          {o.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}

            {f.numberAttrs.map((attr) => (
              <View key={attr.key}>
                <Text className="font-sans text-xs font-medium text-ink/60">
                  {attr.label}
                  {attr.unit ? ` (mín. ${attr.unit})` : ""}
                </Text>
                <TextInput
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#1e1b2e66"
                  value={f.numVals[attr.key] ?? ""}
                  onChangeText={(t) => f.setNum(attr.key, t)}
                  className="mt-1.5 rounded-xl border border-ink/20 bg-white px-3 py-2 font-sans text-base text-ink"
                />
              </View>
            ))}

            {f.boolAttrs.map((attr) => (
              <CheckRow
                key={attr.key}
                label={attr.label}
                checked={!!f.boolVals[attr.key]}
                onToggle={() => f.setBool(attr.key, !f.boolVals[attr.key])}
              />
            ))}
          </View>
        </Section>
      )}
    </ScrollView>
  );
};

export default ExploreFilters;
