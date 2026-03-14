import { useMutation, useQuery } from "@tanstack/react-query";
import type { MenuCategory, ShopInfo, ShoppingItem } from "../backend.d";
import { useActor } from "./useActor";

export function useShopInfo() {
  const { actor, isFetching } = useActor();
  return useQuery<ShopInfo>({
    queryKey: ["shopInfo"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getShopInfo();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMenuCategories() {
  const { actor, isFetching } = useActor();
  return useQuery<MenuCategory[]>({
    queryKey: ["menuCategories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMenuCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePopularItems() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["popularItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPopularItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isStripeConfigured"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateCheckoutSession() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      items,
      successUrl,
      cancelUrl,
    }: {
      items: ShoppingItem[];
      successUrl: string;
      cancelUrl: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createCheckoutSession(items, successUrl, cancelUrl);
    },
  });
}

export function useInitializeData() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      return actor.initializeData();
    },
  });
}
