import React from "react";
import { Linking } from "react-native";
import { gql, useMutation } from "@apollo/client";
import * as DocumentPicker from "expo-document-picker";
import { FileText, Trash2, Plus, UploadCloud } from "lucide-react-native";
import { View, Text, Pressable } from "@/tw";
import { useProfessional } from "@/context/professional";
import { useToast } from "@/context/toast";
import { uploadFile, type UploadAsset } from "@/lib/upload";
import { DOCUMENT_TYPES } from "@/utils/data";
import Button from "@/components/ui/button";
import Combobox from "@/components/ui/combobox";
import Modal from "@/components/ui/modal";
import VerificationPremiumCard from "@/components/professional/verification-premium-card";

const CREATE_USER_DOC = gql`
  mutation CreateUserDoc($input: CreateUserDocInput!) {
    createUserDoc(input: $input) {
      status
    }
  }
`;
const REMOVE_USER_DOC = gql`
  mutation RemoveUserDoc($uuid: String!) {
    removeUserDoc(uuid: $uuid) {
      status
    }
  }
`;

/** Gestor de documentos (port del web, subida con expo-document-picker). */
const DocumentsManager: React.FC = () => {
  const { userDocs, refetchDocs } = useProfessional();
  const toast = useToast();

  const [open, setOpen] = React.useState(false);
  const [docType, setDocType] = React.useState(DOCUMENT_TYPES[0].value);
  const [asset, setAsset] = React.useState<UploadAsset | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const [createDoc] = useMutation(CREATE_USER_DOC);
  const [removeDoc] = useMutation(REMOVE_USER_DOC);

  const reset = () => {
    setOpen(false);
    setAsset(null);
    setDocType(DOCUMENT_TYPES[0].value);
  };

  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: ["image/*", "application/pdf"],
      copyToCacheDirectory: true,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const a = res.assets[0];
    setAsset({
      uri: a.uri,
      name: a.name ?? "documento",
      type: a.mimeType ?? "application/octet-stream",
    });
  };

  const handleUpload = async () => {
    if (!asset) {
      toast.warning("Elija un archivo");
      return;
    }
    setSubmitting(true);
    try {
      const fileUrl = await uploadFile(asset);
      await createDoc({ variables: { input: { documentType: docType, fileUrl } } });
      await refetchDocs();
      reset();
      toast.success("Documento subido");
    } catch (err: any) {
      toast.error(err.message || "No se pudo subir el documento.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (uuid: string) => {
    try {
      await removeDoc({ variables: { uuid } });
      await refetchDocs();
      toast.success("Documento eliminado");
    } catch (err: any) {
      toast.error(err.message || "No se pudo eliminar el documento.");
    }
  };

  return (
    <View className="gap-5">
      <VerificationPremiumCard />

      <View className="flex-row items-center justify-between gap-3">
        <Text className="flex-1 font-sans text-sm text-ink/70">
          Suba los documentos que respaldan su identidad y competencia.
        </Text>
        <Button onPress={() => setOpen(true)}>
          <Plus color="#ffffff" size={18} />
          <Text className="font-sans text-base font-bold text-white">Subir</Text>
        </Button>
      </View>

      {userDocs.length === 0 ? (
        <View className="items-center rounded-3xl border border-dashed border-ink/15 bg-white p-10">
          <FileText color="#1e1b2e4d" size={40} />
          <Text className="mt-3 font-sans font-medium text-ink">
            Aún no tiene documentos
          </Text>
          <Text className="mt-1 text-center font-sans text-sm text-ink/60">
            Suba su primer documento para avanzar con la verificación.
          </Text>
        </View>
      ) : (
        <View className="gap-3">
          {userDocs.map((doc) => (
            <View
              key={doc.uuid}
              className="flex-row items-center gap-3 rounded-2xl border border-ink/10 bg-white p-4"
            >
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-ink">
                <FileText color="#ff6a4c" size={20} />
              </View>
              <View className="min-w-0 flex-1">
                <Text className="font-sans font-medium text-ink" numberOfLines={1}>
                  {doc.documentType}
                </Text>
                <Pressable onPress={() => Linking.openURL(doc.fileUrl)}>
                  <Text className="font-sans text-sm text-ink/55 underline">
                    Ver archivo
                  </Text>
                </Pressable>
              </View>
              <Pressable
                onPress={() => handleRemove(doc.uuid)}
                className="h-10 w-10 items-center justify-center rounded-xl active:bg-destructive/10"
              >
                <Trash2 color="#1e1b2e80" size={20} />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {/* Modal de subida */}
      <Modal open={open} onClose={reset} title="Subir documento">
        <Combobox
          label="Tipo de documento"
          options={DOCUMENT_TYPES}
          value={docType}
          onChange={(v) => setDocType(v as string)}
        />
        <Text className="mb-1.5 mt-4 font-sans text-sm font-medium text-ink">
          Archivo
        </Text>
        <Pressable
          onPress={pickFile}
          className="items-center gap-2 rounded-2xl border border-dashed border-ink/25 bg-mist px-4 py-8 active:opacity-80"
        >
          <UploadCloud color="#1e1b2e66" size={28} />
          <Text className="font-sans text-sm font-medium text-ink">
            {asset ? asset.name : "Toque para elegir un archivo"}
          </Text>
          <Text className="font-sans text-xs text-ink/50">PDF o imagen</Text>
        </Pressable>

        <Button
          className="mt-5"
          fullWidth
          disabled={!asset}
          loading={submitting}
          loadingText="Subiendo…"
          onPress={handleUpload}
        >
          Subir documento
        </Button>
      </Modal>
    </View>
  );
};

export default DocumentsManager;
