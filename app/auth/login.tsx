import { ScrollView, Text, View, Pressable, TextInput, Alert, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as Auth from "@/lib/_core/auth";
import { trpc } from "@/lib/trpc";
import { startOAuthLogin } from "@/constants/oauth";

/**
 * Tela de Login - StreamFlix
 * Permite login via OAuth ou cadastro manual com email
 */
export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const handleOAuthLogin = async () => {
    try {
      setIsLoading(true);
      // Iniciar fluxo OAuth usando a função padrão do sistema
      await startOAuthLogin();
    } catch (error) {
      console.error("[Login] Erro ao iniciar OAuth:", error);
      Alert.alert("Erro", "Não foi possível iniciar o login. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const signupMutation = trpc.auth.signupWithEmail.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        Alert.alert(
          "Cadastro Realizado",
          "Seu cadastro foi realizado com sucesso! Agora você pode fazer login.",
          [
            {
              text: "OK",
              onPress: () => {
                setShowEmailForm(false);
                setFormData({ name: "", email: "" });
              },
            },
          ]
        );
      } else {
        Alert.alert("Erro", data.message);
      }
    },
    onError: (error) => {
      Alert.alert("Erro", error.message || "Não foi possível realizar o cadastro.");
    },
  });

  const handleEmailSignup = async () => {
    if (!formData.name || !formData.email) {
      Alert.alert("Erro", "Por favor, preencha todos os campos");
      return;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert("Erro", "Por favor, insira um email válido");
      return;
    }

    signupMutation.mutate(formData);
  };

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="flex-1 px-6 py-12">
          {/* Logo/Header */}
          <View className="items-center mb-12 mt-8">
            <Text className="text-primary text-5xl font-bold mb-3">StreamFlix</Text>
            <Text className="text-muted text-base text-center">
              Assista aos melhores vídeos em um só lugar
            </Text>
          </View>

          {!showEmailForm ? (
            <>
              {/* Botão OAuth Login */}
              <View className="mb-6">
                <Pressable
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.9 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  })}
                  onPress={handleOAuthLogin}
                  disabled={isLoading}
                >
                  <View className="bg-primary rounded-xl p-4 flex-row items-center justify-center">
                    {isLoading ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Text className="text-white text-base font-bold">
                          Entrar com OAuth
                        </Text>
                      </>
                    )}
                  </View>
                </Pressable>
              </View>

              {/* Divisor */}
              <View className="flex-row items-center mb-6">
                <View className="flex-1 h-px bg-border" />
                <Text className="text-muted text-sm mx-4">OU</Text>
                <View className="flex-1 h-px bg-border" />
              </View>

              {/* Botão Cadastro com Email */}
              <View className="mb-6">
                <Pressable
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.9 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  })}
                  onPress={() => setShowEmailForm(true)}
                >
                  <View className="bg-surface rounded-xl p-4 flex-row items-center justify-center border border-border">
                    <Text className="text-foreground text-base font-bold">
                      Cadastrar com Email
                    </Text>
                  </View>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              {/* Formulário de Cadastro com Email */}
              <View className="mb-6">
                <Text className="text-foreground text-xl font-bold mb-6">
                  Cadastro com Email
                </Text>

                {/* Nome */}
                <View className="mb-4">
                  <Text className="text-foreground text-sm font-medium mb-2">
                    Nome Completo *
                  </Text>
                  <TextInput
                    className="bg-surface text-foreground rounded-lg px-4 py-3 border border-border"
                    placeholder="Digite seu nome"
                    placeholderTextColor={colors.muted}
                    value={formData.name}
                    onChangeText={(text) =>
                      setFormData({ ...formData, name: text })
                    }
                    editable={!isLoading}
                  />
                </View>

                {/* Email */}
                <View className="mb-6">
                  <Text className="text-foreground text-sm font-medium mb-2">
                    Email *
                  </Text>
                  <TextInput
                    className="bg-surface text-foreground rounded-lg px-4 py-3 border border-border"
                    placeholder="seu@email.com"
                    placeholderTextColor={colors.muted}
                    value={formData.email}
                    onChangeText={(text) =>
                      setFormData({ ...formData, email: text })
                    }
                    autoCapitalize="none"
                    keyboardType="email-address"
                    editable={!isLoading}
                  />
                </View>

                {/* Botão Cadastrar */}
                <Pressable
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.9 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  })}
                  onPress={handleEmailSignup}
                  disabled={isLoading || signupMutation.isPending}
                >
                  <View className="bg-primary rounded-xl p-4 flex-row items-center justify-center mb-3">
                    {(isLoading || signupMutation.isPending) ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text className="text-white text-base font-bold">
                        Cadastrar
                      </Text>
                    )}
                  </View>
                </Pressable>

                {/* Botão Voltar */}
                <Pressable
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.7 : 1,
                  })}
                  onPress={() => {
                    setShowEmailForm(false);
                    setFormData({ name: "", email: "" });
                  }}
                  disabled={isLoading}
                >
                  <View className="items-center py-3">
                    <Text className="text-muted text-sm">
                      Voltar para opções de login
                    </Text>
                  </View>
                </Pressable>
              </View>
            </>
          )}

          {/* Informação adicional */}
          <View className="mt-8">
            <Text className="text-muted text-xs text-center">
              Ao continuar, você concorda com nossos Termos de Serviço e
              Política de Privacidade
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
