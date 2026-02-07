import { ScrollView, Text, View, Pressable, TextInput, Modal, Alert, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { isDriveUrl, convertDriveUrlToStreamUrl } from "@/lib/google-drive-utils";

/**
 * Tela de Admin - StreamFlix
 * Permite gerenciar vídeos (apenas para administradores)
 */
export default function AdminScreen() {
  const colors = useColors();
  const { user, isAuthenticated } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState<any>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    driveUrl: "",
    thumbnailUrl: "",
    category: "",
    duration: "",
  });

  // Queries
  const { data: videos, isLoading, refetch } = trpc.videos.list.useQuery();

  // Mutations
  const createMutation = trpc.videos.create.useMutation({
    onSuccess: () => {
      refetch();
      setShowAddModal(false);
      resetForm();
      Alert.alert("Sucesso", "Vídeo adicionado com sucesso!");
    },
    onError: (error) => {
      Alert.alert("Erro", error.message);
    },
  });

  const updateMutation = trpc.videos.update.useMutation({
    onSuccess: () => {
      refetch();
      setShowAddModal(false);
      setEditingVideo(null);
      resetForm();
      Alert.alert("Sucesso", "Vídeo atualizado com sucesso!");
    },
    onError: (error) => {
      Alert.alert("Erro", error.message);
    },
  });

  const deleteMutation = trpc.videos.delete.useMutation({
    onSuccess: () => {
      refetch();
      Alert.alert("Sucesso", "Vídeo removido com sucesso!");
    },
    onError: (error) => {
      Alert.alert("Erro", error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      driveUrl: "",
      thumbnailUrl: "",
      category: "",
      duration: "",
    });
  };

  const handleOpenAddModal = () => {
    resetForm();
    setEditingVideo(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (video: any) => {
    setFormData({
      title: video.title || "",
      description: video.description || "",
      driveUrl: video.driveUrl || "",
      thumbnailUrl: video.thumbnailUrl || "",
      category: video.category || "",
      duration: video.duration || "",
    });
    setEditingVideo(video);
    setShowAddModal(true);
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.driveUrl) {
      Alert.alert("Erro", "Título e URL do Google Drive são obrigatórios");
      return;
    }

    // Converter URL do Google Drive para formato de streaming se necessário
    const processedData = {
      ...formData,
      driveUrl: isDriveUrl(formData.driveUrl) 
        ? convertDriveUrlToStreamUrl(formData.driveUrl)
        : formData.driveUrl,
    };

    if (editingVideo) {
      updateMutation.mutate({
        id: editingVideo.id,
        ...processedData,
      });
    } else {
      createMutation.mutate(processedData);
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      "Confirmar exclusão",
      "Tem certeza que deseja remover este vídeo?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: () => deleteMutation.mutate({ id }),
        },
      ]
    );
  };

  // Verificar autenticação e permissão
  if (!isAuthenticated) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-muted text-lg text-center mb-4">
            Faça login para acessar o painel administrativo
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (user?.role !== "admin") {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-muted text-lg text-center">
            Você não tem permissão para acessar esta área
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 py-4">
          <Text className="text-foreground text-2xl font-bold">
            Painel Admin
          </Text>
          <Text className="text-muted text-sm mt-1">
            Gerencie os vídeos da plataforma
          </Text>
        </View>

        {/* Estatísticas */}
        <View className="px-4 mb-6">
          <View className="flex-row gap-3">
            <View className="flex-1 bg-surface rounded-xl p-4">
              <Text className="text-muted text-sm mb-1">Total de Vídeos</Text>
              <Text className="text-foreground text-2xl font-bold">
                {videos?.length || 0}
              </Text>
            </View>
            <View className="flex-1 bg-surface rounded-xl p-4">
              <Text className="text-muted text-sm mb-1">Categorias</Text>
              <Text className="text-foreground text-2xl font-bold">
                {new Set(videos?.map((v) => v.category)).size || 0}
              </Text>
            </View>
          </View>
        </View>

        {/* Botão Adicionar Vídeo */}
        <View className="px-4 mb-6">
          <Pressable
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
            onPress={handleOpenAddModal}
          >
            <View className="bg-primary rounded-xl p-4 flex-row items-center justify-center">
              <IconSymbol name="plus.circle.fill" size={24} color="#FFFFFF" />
              <Text className="text-white text-base font-bold ml-2">
                Adicionar Novo Vídeo
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Lista de Vídeos */}
        <View className="px-4 mb-6">
          <Text className="text-foreground text-lg font-bold mb-3">
            Vídeos Cadastrados
          </Text>

          {isLoading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : videos && videos.length > 0 ? (
            videos.map((video) => (
              <View key={video.id} className="bg-surface rounded-xl p-4 mb-3">
                <View className="flex-row items-center">
                  <View className="flex-1">
                    <Text className="text-foreground text-base font-medium mb-1">
                      {video.title}
                    </Text>
                    <Text className="text-muted text-xs">
                      {video.duration} • {video.views} views • {video.category}
                    </Text>
                  </View>
                  <View className="flex-row gap-2">
                    <Pressable
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.6 : 1,
                      })}
                      onPress={() => handleOpenEditModal(video)}
                    >
                      <View className="w-10 h-10 items-center justify-center bg-background rounded-lg">
                        <Text className="text-foreground text-lg">✏️</Text>
                      </View>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.6 : 1,
                      })}
                      onPress={() => handleDelete(video.id)}
                    >
                      <View className="w-10 h-10 items-center justify-center bg-background rounded-lg">
                        <Text className="text-primary text-lg">🗑️</Text>
                      </View>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View className="py-8 items-center">
              <Text className="text-muted text-base">
                Nenhum vídeo cadastrado
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal de Adicionar/Editar */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-background">
          <ScreenContainer>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Header do Modal */}
              <View className="px-4 py-4 flex-row items-center justify-between">
                <Text className="text-foreground text-xl font-bold">
                  {editingVideo ? "Editar Vídeo" : "Adicionar Vídeo"}
                </Text>
                <Pressable
                  onPress={() => {
                    setShowAddModal(false);
                    setEditingVideo(null);
                  }}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <View className="w-10 h-10 items-center justify-center">
                    <Text className="text-foreground text-2xl">×</Text>
                  </View>
                </Pressable>
              </View>

              {/* Formulário */}
              <View className="px-4 gap-4">
                {/* Título */}
                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">
                    Título *
                  </Text>
                  <TextInput
                    className="bg-surface text-foreground rounded-lg px-4 py-3"
                    placeholder="Digite o título do vídeo"
                    placeholderTextColor={colors.muted}
                    value={formData.title}
                    onChangeText={(text) =>
                      setFormData({ ...formData, title: text })
                    }
                  />
                </View>

                {/* URL do Google Drive */}
                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">
                    URL do Google Drive *
                  </Text>
                  <TextInput
                    className="bg-surface text-foreground rounded-lg px-4 py-3"
                    placeholder="https://drive.google.com/..."
                    placeholderTextColor={colors.muted}
                    value={formData.driveUrl}
                    onChangeText={(text) =>
                      setFormData({ ...formData, driveUrl: text })
                    }
                    autoCapitalize="none"
                    keyboardType="url"
                  />
                </View>

                {/* Descrição */}
                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">
                    Descrição
                  </Text>
                  <TextInput
                    className="bg-surface text-foreground rounded-lg px-4 py-3"
                    placeholder="Descrição do vídeo"
                    placeholderTextColor={colors.muted}
                    value={formData.description}
                    onChangeText={(text) =>
                      setFormData({ ...formData, description: text })
                    }
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>

                {/* Thumbnail URL */}
                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">
                    URL da Thumbnail
                  </Text>
                  <TextInput
                    className="bg-surface text-foreground rounded-lg px-4 py-3"
                    placeholder="https://..."
                    placeholderTextColor={colors.muted}
                    value={formData.thumbnailUrl}
                    onChangeText={(text) =>
                      setFormData({ ...formData, thumbnailUrl: text })
                    }
                    autoCapitalize="none"
                    keyboardType="url"
                  />
                </View>

                {/* Categoria */}
                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">
                    Categoria
                  </Text>
                  <TextInput
                    className="bg-surface text-foreground rounded-lg px-4 py-3"
                    placeholder="Ex: Animação, Ficção, Tutorial"
                    placeholderTextColor={colors.muted}
                    value={formData.category}
                    onChangeText={(text) =>
                      setFormData({ ...formData, category: text })
                    }
                  />
                </View>

                {/* Duração */}
                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">
                    Duração
                  </Text>
                  <TextInput
                    className="bg-surface text-foreground rounded-lg px-4 py-3"
                    placeholder="Ex: 12:34"
                    placeholderTextColor={colors.muted}
                    value={formData.duration}
                    onChangeText={(text) =>
                      setFormData({ ...formData, duration: text })
                    }
                  />
                </View>

                {/* Botão Salvar */}
                <View className="mt-4 mb-8">
                  <Pressable
                    style={({ pressed }) => ({
                      opacity: pressed ? 0.9 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    })}
                    onPress={handleSubmit}
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    <View className="bg-primary rounded-full py-4 items-center">
                      {createMutation.isPending || updateMutation.isPending ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text className="text-white text-base font-bold">
                          {editingVideo ? "Atualizar Vídeo" : "Adicionar Vídeo"}
                        </Text>
                      )}
                    </View>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </ScreenContainer>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
