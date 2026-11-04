"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/auth-context";
import { useInfiniteNews } from "@/modules/news/hooks/useNewsQueries";
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations";
import { NewsResource } from "@/modules/news/types";
import { useTranslation } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  Search,
  Newspaper,
  MoreVertical,
  Edit,
  Trash2,
  Globe,
  Archive,
  EyeOff,
  Tag,
  Plus,
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  ImageIcon,
  Sparkles,
  Calendar,
  Layers,
  Clock,
  Maximize2,
} from "lucide-react";

const CATEGORY_COLORS: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  announcement: {
    bg: "bg-blue-500/10",
    text: "text-blue-600 dark:text-blue-400",
    border: "border-blue-500/20",
  },
  event: {
    bg: "bg-purple-500/10",
    text: "text-purple-600 dark:text-purple-400",
    border: "border-purple-500/20",
  },
  internal: {
    bg: "bg-slate-500/10",
    text: "text-slate-600 dark:text-slate-400",
    border: "border-slate-500/20",
  },
  campaign: {
    bg: "bg-orange-500/10",
    text: "text-orange-600 dark:text-orange-400",
    border: "border-orange-500/20",
  },
  testimony: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/20",
  },
};

const STATUS_CLASSES: Record<string, string> = {
  draft:
    "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  published:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  archived:
    "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30",
};

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatRelativeTime(dateString: string | null, locale: string, t: (key: string, params?: Record<string, string | number>) => string): string {
  if (!dateString) return t("news.time.recently");
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  const localeTag = locale === "en" ? "en-US" : "es-CO";

  if (diffInSeconds < 60) return t("news.time.just_now");
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return t("news.time.minutes_ago", { count: minutes });
  }
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return t("news.time.hours_ago", { count: hours });
  }
  if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return t("news.time.days_ago", { count: days });
  }

  return date.toLocaleDateString(localeTag, { day: "numeric", month: "short" });
}

function NewsCardSkeleton() {
  return (
    <Card className="overflow-hidden border border-border/80 shadow-2xs">
      <CardHeader className="p-4 pb-2">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </CardContent>
      <CardFooter className="p-3 border-t border-border/60 flex justify-between">
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="h-8 w-20 rounded-md" />
      </CardFooter>
    </Card>
  );
}

function NewsSocialPost({
  item,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onArchive,
  isActing,
  onOpenImage,
}: {
  item: NewsResource;
  onEdit: () => void;
  onDelete: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onArchive: () => void;
  isActing: boolean;
  onOpenImage: (url: string, title: string) => void;
}) {
  const { t, locale } = useTranslation();
  const attrs = item.attributes;

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(
    // eslint-disable-next-line react-hooks/purity
    Math.floor(Math.random() * 12) + 1,
  );
  const [saved, setSaved] = useState(false);
  const [expandedText, setExpandedText] = useState(false);

  const categoryStyle = CATEGORY_COLORS[attrs.category] ?? {
    bg: "bg-muted",
    text: "text-muted-foreground",
    border: "border-border",
  };
  const statusClass = STATUS_CLASSES[attrs.status] ?? "";
  const contentPreview = stripHtml(attrs.content);
  const imageUrl = attrs.file?.data?.attributes?.url;

  const toggleLike = () => {
    setLiked((prev) => {
      setLikesCount((c) => (prev ? c - 1 : c + 1));
      return !prev;
    });
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success(t("news.social.share_success"), {
        position: "top-right",
      });
    }
  };

  return (
    <Card className="group overflow-hidden border border-border/80 shadow-2xs hover:border-primary/20 transition-all duration-200">
      {/* Header del Autor */}
      <CardHeader className="p-4 pb-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar
              name="GraceOS Noticias"
              color="#4f46e5"
              className="size-10 font-bold text-xs shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-semibold text-xs text-foreground truncate">
                  GraceOS Editorial
                </span>
                <Badge
                  variant="outline"
                  className={`text-[10px] py-0 px-1.5 font-mono ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}
                >
                  {t(`news.categories.${attrs.category}`) || attrs.category}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono">
                <span className="flex items-center gap-1">
                  <Clock className="size-3" />
                  {formatRelativeTime(attrs.published_at || attrs.created_at, locale, t)}
                </span>
                <span>•</span>
                <span
                  className={`px-1.5 py-0 rounded text-[10px] font-medium border ${statusClass}`}
                >
                  {t(`news.status.${attrs.status}`) || attrs.status_label}
                </span>
              </div>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-foreground shrink-0"
                disabled={isActing}
              >
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="size-4 mr-2 text-primary" />
                {t("news.actions.edit")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {attrs.status === "draft" && (
                <DropdownMenuItem onClick={onPublish}>
                  <Globe className="size-4 mr-2 text-emerald-500" />
                  {t("news.actions.publish")}
                </DropdownMenuItem>
              )}
              {attrs.status === "published" && (
                <DropdownMenuItem onClick={onUnpublish}>
                  <EyeOff className="size-4 mr-2 text-amber-500" />
                  {t("news.actions.unpublish")}
                </DropdownMenuItem>
              )}
              {attrs.status !== "archived" && (
                <DropdownMenuItem onClick={onArchive}>
                  <Archive className="size-4 mr-2 text-slate-500" />
                  {t("news.actions.archive")}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="size-4 mr-2" />
                {t("news.actions.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      {/* Contenido Titular y Texto */}
      <CardContent className="p-4 pt-1 flex flex-col gap-2">
        <h3 className="font-bold text-sm text-foreground leading-snug tracking-tight">
          {attrs.title}
        </h3>

        <div className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
          {expandedText || contentPreview.length <= 180 ? (
            contentPreview
          ) : (
            <>
              {contentPreview.slice(0, 180)}...
              <button
                type="button"
                onClick={() => setExpandedText(true)}
                className="ml-1 text-primary font-semibold hover:underline"
              >
                {t("news.read_more")}
              </button>
            </>
          )}
        </div>
      </CardContent>

      {/* Banner Fotográfico / Imagen del Post */}
      {imageUrl && (
        <div
          onClick={() => onOpenImage(imageUrl, attrs.title)}
          className="relative w-full h-64 sm:h-72 bg-muted/40 overflow-hidden cursor-pointer group/img"
        >
          <Image
            src={imageUrl}
            alt={attrs.title}
            fill
            className="object-cover transition-transform duration-300 group-hover/img:scale-105"
            unoptimized
          />
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
            <div className="bg-background/90 text-foreground px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-md">
              <Maximize2 className="size-3.5 text-primary" />
              <span>{t("news.full_image")}</span>
            </div>
          </div>
        </div>
      )}

      {/* Barra Social de Interacciones */}
      <CardFooter className="p-2 px-3 border-t border-border/60 flex items-center justify-between bg-muted/20">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLike}
            className={`gap-1.5 text-xs font-medium ${liked ? "text-rose-500 hover:text-rose-600 bg-rose-500/10" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Heart
              className={`size-4 ${liked ? "fill-rose-500 text-rose-500" : ""}`}
            />
            <span>{likesCount}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <MessageSquare className="size-4" />
            <span>{t("news.social.comment")}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <Share2 className="size-4" />
            <span className="hidden sm:inline">{t("news.social.share")}</span>
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setSaved(!saved)}
            className={
              saved
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground"
            }
          >
            <Bookmark className={`size-4 ${saved ? "fill-primary" : ""}`} />
          </Button>

          <Button asChild variant="outline" size="xs" className="gap-1 text-xs">
            <Link href={`/news/${item.id}/editar`}>
              <Edit className="size-3.5" />
              <span>{t("news.actions.edit")}</span>
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export default function NewsContent() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { user } = useAuth();

  const userAvatarUrl = user?.avatar ?? undefined;

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const [previewImage, setPreviewImage] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const filters = useMemo(
    () => ({
      perPage: 6,
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(filterCategory !== "all" && { category: filterCategory }),
      ...(filterStatus !== "all" && { status: filterStatus }),
    }),
    [debouncedSearch, filterCategory, filterStatus],
  );

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteNews(filters);

  const mutations = useNewsMutations();

  // Sentinel observer for infinite scrolling
  const observerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!observerRef.current || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value);
    }, 350);
  };

  const newsItems: NewsResource[] = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? [];
  }, [data]);

  const totalNews = data?.pages[0]?.meta?.total ?? newsItems.length;

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      {/* 3-Column LinkedIn/Social Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMNA IZQUIERDA: Filtros de Navegación */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {/* Menú de Filtros Rápidos */}
          <Card className="border border-border/80 shadow-2xs p-2 flex flex-col gap-1">
            <span className="text-[11px] font-mono font-semibold text-muted-foreground px-3 py-1.5 uppercase tracking-wider">
              Categorías de Anuncios
            </span>

            <Button
              variant={filterCategory === "all" ? "secondary" : "ghost"}
              size="sm"
              className="justify-start gap-2 text-xs font-medium"
              onClick={() => setFilterCategory("all")}
            >
              <Layers className="size-4 text-primary" />
              <span>Todas las Categorías</span>
            </Button>

            <Button
              variant={
                filterCategory === "announcement" ? "secondary" : "ghost"
              }
              size="sm"
              className="justify-start gap-2 text-xs font-medium"
              onClick={() => setFilterCategory("announcement")}
            >
              <Sparkles className="size-4 text-blue-500" />
              <span>{t("news.categories.announcement") || "Anuncios"}</span>
            </Button>

            <Button
              variant={filterCategory === "event" ? "secondary" : "ghost"}
              size="sm"
              className="justify-start gap-2 text-xs font-medium"
              onClick={() => setFilterCategory("event")}
            >
              <Calendar className="size-4 text-purple-500" />
              <span>{t("news.categories.event") || "Eventos"}</span>
            </Button>

            <Button
              variant={filterCategory === "campaign" ? "secondary" : "ghost"}
              size="sm"
              className="justify-start gap-2 text-xs font-medium"
              onClick={() => setFilterCategory("campaign")}
            >
              <Tag className="size-4 text-orange-500" />
              <span>{t("news.categories.campaign") || "Campañas"}</span>
            </Button>

            <Button
              variant={filterCategory === "testimony" ? "secondary" : "ghost"}
              size="sm"
              className="justify-start gap-2 text-xs font-medium"
              onClick={() => setFilterCategory("testimony")}
            >
              <Heart className="size-4 text-emerald-500" />
              <span>{t("news.categories.testimony") || "Testimonios"}</span>
            </Button>
          </Card>
        </div>

        {/* COLUMNA CENTRAL: Muro de Noticias con Scroll Infinito */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Caja Estilo LinkedIn "Crear Publicación" */}
          <Card className="border border-border/80 shadow-2xs p-4 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={user?.name || "Usuario GraceOS"}
                avatar={userAvatarUrl}
                color={user?.color}
                className="size-10 font-bold text-xs shrink-0"
              />
              <Button
                asChild
                variant="outline"
                className="flex-1 justify-start text-muted-foreground hover:text-foreground text-xs h-10 rounded-full border-border/80 bg-muted/30 px-4 font-normal"
              >
                <Link href="/news/crear">
                  <span className="truncate">
                    {t("news.composer.placeholder")}
                  </span>
                </Link>
              </Button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="gap-1.5 text-muted-foreground hover:text-primary"
              >
                <Link href="/news/crear">
                  <ImageIcon className="size-4 text-blue-500" />
                  <span>{t("news.composer.image")}</span>
                </Link>
              </Button>

              <Button
                asChild
                variant="ghost"
                size="sm"
                className="gap-1.5 text-muted-foreground hover:text-primary"
              >
                <Link href="/news/crear">
                  <Calendar className="size-4 text-purple-500" />
                  <span>{t("news.composer.event")}</span>
                </Link>
              </Button>

              <Button
                asChild
                variant="ghost"
                size="sm"
                className="gap-1.5 text-muted-foreground hover:text-primary"
              >
                <Link href="/news/crear">
                  <Sparkles className="size-4 text-amber-500" />
                  <span>{t("news.composer.announcement")}</span>
                </Link>
              </Button>

              <PermissionGuard permissions={[PERMISSIONS.NEWS.CREATE]}>
                <Button asChild size="xs" className="gap-1 rounded-full px-3">
                  <Link href="/news/crear">
                    <Plus data-icon="inline-start" />
                    <span>{t("news.actions.publish")}</span>
                  </Link>
                </Button>
              </PermissionGuard>
            </div>
          </Card>

          {/* Barra de Filtros y Búsqueda */}
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder={
                  t("news.filters.search_placeholder") ||
                  "Buscar noticias por título o contenido..."
                }
                className="pl-9 text-xs h-9"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[150px] text-xs h-9">
                <SelectValue
                  placeholder={t("news.filters.status_placeholder") || "Estado"}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t("news.filters.all_statuses") || "Todos los estados"}
                </SelectItem>
                <SelectItem value="published">
                  {t("news.status.published") || "Publicados"}
                </SelectItem>
                <SelectItem value="draft">
                  {t("news.status.draft") || "Borradores"}
                </SelectItem>
                <SelectItem value="archived">
                  {t("news.status.archived") || "Archivados"}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Feed de Noticias con Scroll Infinito */}
          {isLoading ? (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <NewsCardSkeleton key={i} />
              ))}
            </div>
          ) : newsItems.length === 0 ? (
            <Card className="p-8 text-center border-dashed">
              <div className="size-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                <Newspaper className="size-6 text-muted-foreground" />
              </div>
              <h3 className="font-bold text-base text-foreground mb-1">
                {t("news.empty.title") || "Sin noticias publicadas"}
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                {search || filterCategory !== "all" || filterStatus !== "all"
                  ? t("news.empty.filtered") ||
                    "No se encontraron noticias que coincidan con los filtros aplicados."
                  : t("news.empty.blank") ||
                    "Aún no se han creado publicaciones. ¡Sé el primero en compartir un anuncio!"}
              </p>
              <Button asChild size="sm">
                <Link href="/news/crear">
                  <Plus data-icon="inline-start" />
                  {t("news.form.btn_new") || "Nueva Noticia"}
                </Link>
              </Button>
            </Card>
          ) : (
            <div className="flex flex-col gap-5">
              {newsItems.map((item: NewsResource) => (
                <NewsSocialPost
                  key={item.id}
                  item={item}
                  onEdit={() => router.push(`/news/${item.id}/editar`)}
                  onDelete={() => mutations.destroy.mutate(item.id)}
                  onPublish={() => mutations.publish.mutate(item.id)}
                  onUnpublish={() => mutations.unpublish.mutate(item.id)}
                  onArchive={() => mutations.archive.mutate(item.id)}
                  isActing={mutations.isLoading}
                  onOpenImage={(url, title) => setPreviewImage({ url, title })}
                />
              ))}

              {/* Elemento Centinela para Scroll Infinito */}
              <div
                ref={observerRef}
                className="py-4 flex justify-center items-center min-h-[40px]"
              >
                {isFetchingNextPage ? (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                    <Spinner className="size-4" />
                    <span>{t("news.loading_more")}</span>
                  </div>
                ) : !hasNextPage && newsItems.length > 0 ? (
                  <p className="text-xs font-mono text-muted-foreground text-center">
                    ✓ Has llegado al final de las noticias.
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA: Recomendaciones y Tendencias */}
        <div className="lg:col-span-3 hidden lg:flex flex-col gap-4">
          <Card className="border border-border/80 shadow-2xs p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-border/60 pb-2">
              <h3 className="font-bold text-xs text-foreground uppercase tracking-wider font-mono">
                {t("news.featured.title")}
              </h3>
              <Sparkles className="size-3.5 text-amber-500" />
            </div>

            <div className="flex flex-col gap-3">
              {newsItems.slice(0, 3).map((n: NewsResource) => (
                <div
                  key={n.id}
                  className="flex gap-2 items-start text-xs border-b border-border/40 pb-2 last:border-0 last:pb-0"
                >
                  <div className="size-10 rounded bg-muted shrink-0 overflow-hidden relative">
                    {n.attributes.file?.data?.attributes?.url ? (
                      <Image
                        src={n.attributes.file.data.attributes.url}
                        alt={n.attributes.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <Newspaper className="size-4 text-muted-foreground m-auto inset-0 absolute" />
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h4
                      className="font-semibold text-foreground line-clamp-1 hover:underline cursor-pointer"
                      onClick={() => router.push(`/news/${n.id}/editar`)}
                    >
                      {n.attributes.title}
                    </h4>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {formatRelativeTime(
                        n.attributes.published_at || n.attributes.created_at,
                        locale,
                        t,
                      )}
                    </span>
                  </div>
                </div>
              ))}

              {newsItems.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  {t("news.featured.empty")}
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Modal Lightbox para Vista Previa de Imágenes */}
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-3xl p-2 bg-background border-border">
          <DialogHeader className="px-3 pt-2 pb-0">
            <DialogTitle className="text-sm font-semibold truncate">
              {previewImage?.title}
            </DialogTitle>
          </DialogHeader>
          {previewImage && (
            <div className="relative w-full h-[75vh] max-h-[600px] overflow-hidden rounded-lg bg-black/90 flex items-center justify-center">
              <Image
                src={previewImage.url}
                alt={previewImage.title}
                fill
                className="object-contain"
                unoptimized
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
