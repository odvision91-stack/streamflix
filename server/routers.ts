import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { createEmailUser } from "./email-signup";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    signupWithEmail: publicProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        email: z.string().email(),
      }))
      .mutation(async ({ input }) => {
        return await createEmailUser(input);
      }),
  }),

  // Rotas de vídeos
  videos: router({
    list: publicProcedure.query(async () => {
      return await db.getAllVideos();
    }),
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getVideoById(input.id);
    }),
    search: publicProcedure.input(z.object({ query: z.string() })).query(async ({ input }) => {
      return await db.searchVideos(input.query);
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        driveUrl: z.string().url(),
        thumbnailUrl: z.string().url().optional(),
        category: z.string().max(100).optional(),
        duration: z.string().max(20).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Permitir que qualquer usuário logado adicione vídeos ao agregador
        await db.createVideo({ ...input, createdBy: ctx.user.id, views: 0 });
        return { success: true };
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        driveUrl: z.string().url().optional(),
        thumbnailUrl: z.string().url().optional(),
        category: z.string().max(100).optional(),
        duration: z.string().max(20).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new Error("Apenas administradores podem editar vídeos");
        }
        const { id, ...data } = input;
        await db.updateVideo(id, data);
        return { success: true };
      }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Apenas administradores podem deletar vídeos");
      }
      await db.deleteVideo(input.id);
      return { success: true };
    }),
  }),
  // Rotas de "Minha Lista"
  myList: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getMyListVideos(ctx.user.id);
    }),
    check: protectedProcedure.input(z.object({ videoId: z.number() })).query(async ({ ctx, input }) => {
      return await db.isVideoInMyList(ctx.user.id, input.videoId);
    }),
    add: protectedProcedure.input(z.object({ videoId: z.number() })).mutation(async ({ ctx, input }) => {
      await db.addToMyList({ userId: ctx.user.id, videoId: input.videoId });
      return { success: true };
    }),
    remove: protectedProcedure.input(z.object({ videoId: z.number() })).mutation(async ({ ctx, input }) => {
      await db.removeFromMyList(ctx.user.id, input.videoId);
      return { success: true };
    }),
  }),
  // Rotas de histórico
  watchHistory: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getWatchHistory(ctx.user.id);
    }),
    saveProgress: protectedProcedure
      .input(z.object({ videoId: z.number(), currentTime: z.number(), completed: z.boolean().optional() }))
      .mutation(async ({ ctx, input }) => {
        await db.saveWatchProgress({
          userId: ctx.user.id,
          videoId: input.videoId,
          currentTime: input.currentTime,
          completed: input.completed || false,
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
