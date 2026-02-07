import { ScrollView, Text, View, Pressable, Switch } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useState } from "react";
import { useColors } from "@/hooks/use-colors";

/**
 * Tela de Perfil - StreamFlix
 * Exibe informações do usuário e configurações
 */
export default function ProfileScreen() {
  const colors = useColors();
  const [autoPlay, setAutoPlay] = useState(true);
  const [notifications, setNotifications] = useState(true);

  // Mock user - será substituído por dados reais do OAuth
  const user = {
    name: "Usuário Demo",
    email: "usuario@example.com",
  };

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 py-4">
          <Text className="text-foreground text-2xl font-bold">Perfil</Text>
        </View>

        {/* Informações do Usuário */}
        <View className="px-4 mb-6">
          <View className="bg-surface rounded-xl p-6 items-center">
            <View className="w-20 h-20 bg-primary rounded-full items-center justify-center mb-4">
              <Text className="text-white text-3xl">
                {user.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text className="text-foreground text-xl font-bold mb-1">
              {user.name}
            </Text>
            <Text className="text-muted text-sm">{user.email}</Text>
          </View>
        </View>

        {/* Configurações */}
        <View className="px-4 mb-6">
          <Text className="text-foreground text-lg font-bold mb-3">
            Configurações
          </Text>

          {/* Reprodução Automática */}
          <View className="bg-surface rounded-xl p-4 mb-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-foreground text-base font-medium mb-1">
                  Reprodução Automática
                </Text>
                <Text className="text-muted text-sm">
                  Reproduzir próximo vídeo automaticamente
                </Text>
              </View>
              <Switch
                value={autoPlay}
                onValueChange={setAutoPlay}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Notificações */}
          <View className="bg-surface rounded-xl p-4 mb-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-foreground text-base font-medium mb-1">
                  Notificações
                </Text>
                <Text className="text-muted text-sm">
                  Receber notificações de novos vídeos
                </Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Qualidade de Vídeo */}
          <Pressable
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <View className="bg-surface rounded-xl p-4 mb-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-foreground text-base font-medium mb-1">
                    Qualidade de Vídeo
                  </Text>
                  <Text className="text-muted text-sm">Automática</Text>
                </View>
                <Text className="text-muted text-lg">›</Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Ações */}
        <View className="px-4 mb-8">
          <Text className="text-foreground text-lg font-bold mb-3">Conta</Text>

          {/* Editar Perfil */}
          <Pressable
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <View className="bg-surface rounded-xl p-4 mb-3">
              <Text className="text-foreground text-base font-medium">
                Editar Perfil
              </Text>
            </View>
          </Pressable>

          {/* Sair */}
          <Pressable
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
            onPress={() => console.log("Logout pressed")}
          >
            <View className="bg-surface rounded-xl p-4">
              <Text className="text-primary text-base font-medium">Sair</Text>
            </View>
          </Pressable>
        </View>

        {/* Versão */}
        <View className="px-4 pb-8 items-center">
          <Text className="text-muted text-xs">StreamFlix v1.0.0</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
