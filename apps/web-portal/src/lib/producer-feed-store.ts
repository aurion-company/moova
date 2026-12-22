export type FeedPostCategory =
  | "Line-up"
  | "Virada de Lote"
  | "Bastidores"
  | "Aftermovie"
  | "Promoção";

export interface FeedCommentItem {
  id: string;
  userName: string;
  text: string;
  createdAtLabel: string;
}

export interface ProducerFeedPost {
  id: string;
  producerName: string;
  producerHandle: string;
  producerBadge: string;
  producerAvatar: string;
  city: string;
  category: FeedPostCategory;
  caption: string;
  mediaUrl: string;
  eventSlug?: string;
  eventTitle?: string;
  likesCount: number;
  likedByMe: boolean;
  sharesCount: number;
  createdAtLabel: string;
  comments: FeedCommentItem[];
}

const STORAGE_KEY = "moova-producer-feed-v1";

export const SEED_PRODUCER_POSTS: ProducerFeedPost[] = [
  {
    id: "feed-post-1",
    producerName: "BSB Pulse Entretenimento",
    producerHandle: "@bsbpulse.oficial",
    producerBadge: "Produtor Verificado",
    producerAvatar:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=200&auto=format&fit=crop&q=80",
    city: "Brasília - DF",
    category: "Virada de Lote",
    caption:
      "🔥 ATENÇÃO BRASÍLIA! Restam menos de 55 ingressos do 1º Lote para o ECLIPSE // Open Air Techno no Setor de Clubes Sul. O palco 360º com sistema Funktion-One já está sendo montado à beira do Lago Paranoá. Quem vai colar?",
    mediaUrl:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&auto=format&fit=crop&q=80",
    eventSlug: "eclipse-techno-setor-de-clubes",
    eventTitle: "ECLIPSE // Open Air Techno",
    likesCount: 342,
    likedByMe: false,
    sharesCount: 68,
    createdAtLabel: "há 18 min",
    comments: [
      {
        id: "c-1",
        userName: "Lucas Ferreira",
        text: "Já garanti o meu com cashback Moovs! Vai ser histórico 🔥",
        createdAtLabel: "há 12 min",
      },
      {
        id: "c-2",
        userName: "Mariana Duarte",
        text: "Bonde fechado no Minha Galera, boraaa!",
        createdAtLabel: "há 6 min",
      },
    ],
  },
  {
    id: "feed-post-2",
    producerName: "Pontão Eventos",
    producerHandle: "@pontaoeventos",
    producerBadge: "Produtor Verificado",
    producerAvatar:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=200&auto=format&fit=crop&q=80",
    city: "Brasília - DF",
    category: "Line-up",
    caption:
      "☀️ Pôr do sol no Lago Sul + pagode e sertanejo ao vivo! Acabamos de confirmar participação surpresa no Sunset do Lago deste domingo. Assinantes Moova Pass têm acesso prioritário na entrada.",
    mediaUrl:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200&auto=format&fit=crop&q=80",
    eventSlug: "sunset-pagode-sertanejo-pontao",
    eventTitle: "Sunset do Lago — Pagode & Sertanejo",
    likesCount: 219,
    likedByMe: false,
    sharesCount: 41,
    createdAtLabel: "há 2 horas",
    comments: [
      {
        id: "c-3",
        userName: "Camila Rocha",
        text: "Melhor pôr do sol de Brasília!!",
        createdAtLabel: "há 1 hora",
      },
    ],
  },
  {
    id: "feed-post-3",
    producerName: "Beco Comedy Club",
    producerHandle: "@becocomedy",
    producerBadge: "Casa Verificada",
    producerAvatar:
      "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=200&auto=format&fit=crop&q=80",
    city: "Brasília - DF",
    category: "Bastidores",
    caption:
      "🎤 Passagem de som rolando nos bastidores da 405 Sul! Sessão extra liberada para sábado às 23h com drink autoral incluso no combo da mesa.",
    mediaUrl:
      "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=1200&auto=format&fit=crop&q=80",
    eventSlug: "comedia-na-405-sul-standup",
    eventTitle: "Noite de Stand-up — Clube da 405 Sul",
    likesCount: 164,
    likedByMe: false,
    sharesCount: 27,
    createdAtLabel: "há 5 horas",
    comments: [],
  },
  {
    id: "feed-post-4",
    producerName: "CCBB Cultura Brasília",
    producerHandle: "@ccbbbrasilia",
    producerBadge: "Centro Cultural",
    producerAvatar:
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=200&auto=format&fit=crop&q=80",
    city: "Brasília - DF",
    category: "Aftermovie",
    caption:
      "🎭 Casa cheia na estreia de O Auto da Compadecida no Teatro I! Obrigado a todos os 330 espectadores que aplaudiram de pé. Últimos lugares marcados para este fim de semana.",
    mediaUrl:
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1200&auto=format&fit=crop&q=80",
    eventSlug: "o-auto-da-compadecida-ccbb-bsb",
    eventTitle: "O Auto da Compadecida — Temporada CCBB",
    likesCount: 289,
    likedByMe: false,
    sharesCount: 53,
    createdAtLabel: "ontem",
    comments: [
      {
        id: "c-4",
        userName: "Fernanda Lima",
        text: "Espetáculo emocionante demais, recomendo muito!",
        createdAtLabel: "ontem",
      },
    ],
  },
];

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("moova-feed-change"));
  }
}

export function loadProducerFeed(): ProducerFeedPost[] {
  if (typeof window === "undefined") return SEED_PRODUCER_POSTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(SEED_PRODUCER_POSTS)
      );
      return SEED_PRODUCER_POSTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : SEED_PRODUCER_POSTS;
  } catch {
    return SEED_PRODUCER_POSTS;
  }
}

function saveProducerFeed(posts: ProducerFeedPost[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // WebView restrito
  }
  notifyChange();
}

export function toggleFeedLike(postId: string): ProducerFeedPost[] {
  const next = loadProducerFeed().map((p) => {
    if (p.id !== postId) return p;
    const liked = !p.likedByMe;
    return {
      ...p,
      likedByMe: liked,
      likesCount: liked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
    };
  });
  saveProducerFeed(next);
  return next;
}

export function addFeedComment(
  postId: string,
  userName: string,
  text: string
): ProducerFeedPost[] {
  const clean = text.trim();
  if (!clean) return loadProducerFeed();
  const next = loadProducerFeed().map((p) => {
    if (p.id !== postId) return p;
    return {
      ...p,
      comments: [
        ...p.comments,
        {
          id: `c-${Date.now()}`,
          userName,
          text: clean,
          createdAtLabel: "agora",
        },
      ],
    };
  });
  saveProducerFeed(next);
  return next;
}

export function incrementFeedShare(postId: string): ProducerFeedPost[] {
  const next = loadProducerFeed().map((p) =>
    p.id === postId ? { ...p, sharesCount: p.sharesCount + 1 } : p
  );
  saveProducerFeed(next);
  return next;
}

export function createProducerPost(input: {
  producerName: string;
  producerHandle: string;
  city: string;
  category: FeedPostCategory;
  caption: string;
  mediaUrl: string;
  eventTitle?: string;
  eventSlug?: string;
}): ProducerFeedPost[] {
  const newPost: ProducerFeedPost = {
    id: `feed-post-${Date.now()}`,
    producerName: input.producerName.trim() || "Produtor Verificado MOOVA",
    producerHandle: input.producerHandle.trim() || "@produtor.moova",
    producerBadge: "Produtor Verificado",
    producerAvatar:
      input.mediaUrl ||
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=200",
    city: input.city.trim() || "Brasília - DF",
    category: input.category,
    caption: input.caption.trim(),
    mediaUrl:
      input.mediaUrl.trim() ||
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80",
    eventTitle: input.eventTitle?.trim() || undefined,
    eventSlug: input.eventSlug?.trim() || undefined,
    likesCount: 1,
    likedByMe: true,
    sharesCount: 0,
    createdAtLabel: "agora mesmo",
    comments: [],
  };
  const next = [newPost, ...loadProducerFeed()];
  saveProducerFeed(next);
  return next;
}
