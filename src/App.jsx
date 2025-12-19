import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas'; 

// Ícones
import { 
  Tv, Film, FileVideo, RotateCcw, Play, Star, ChevronRight, Home, Shuffle, Filter, Info, Check, 
  Sparkles, Layers, Trophy, ThumbsUp, Meh, Frown, Zap, Clock, X,
  Ghost, CloudRain, Brain, Flame, Heart, Skull, Rocket, Video, Timer, Users, Smile, Calendar, 
  Share2, Loader2, User, Coffee, Siren, Globe, BookOpen
} from 'lucide-react';

const API_KEY = "513f67f371b277ac4e73892e5e01bd0f"; 
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500"; 
const BACKDROP_URL = "https://image.tmdb.org/t/p/original"; 
const LOGO_URL = "https://image.tmdb.org/t/p/w200";

const ALL_PROVIDERS = [
  { id: 8, name: 'Netflix', color: 'bg-[#E50914] text-white' },
  { id: 119, name: 'Prime Video', color: 'bg-[#00A8E1] text-white' },
  { id: 337, name: 'Disney+', color: 'bg-[#113CCF] text-white' },
  { id: 1899, name: 'Max', color: 'bg-[#002BE7] text-white' },
  { id: 300, name: 'Pluto TV', color: 'bg-[#Facc15] text-black' },
  { id: 283, name: 'Crunchyroll', color: 'bg-[#F47521] text-white' },
  { id: 307, name: 'Globoplay', color: 'bg-gradient-to-r from-orange-400 to-red-600 text-white border-none' },
  { id: 350, name: 'Apple TV+', color: 'bg-[#1c1c1c] text-white' },
  { id: 531, name: 'Paramount+', color: 'bg-[#0064FF] text-white' },
  { id: 227, name: 'Telecine', color: 'bg-[#EB182C] text-white' },
];

const RATING_TIERS = [
  { id: 'any', label: 'Qualquer Nota', sub: 'Surpreenda-me', min: 0, max: 10, bg: 'bg-white text-black hover:bg-gray-200', icon: Zap, iconColor: 'text-purple-600' },
  { id: 'masterpiece', label: '9+ (Obras Primas)', sub: 'Apenas a elite mundial', min: 9, max: 10, bg: 'bg-yellow-500/10 border-yellow-500/40 text-yellow-500', icon: Trophy, iconColor: 'text-yellow-500' },
  { id: 'excellent', label: '8 - 9 (Excelentes)', sub: 'Aclamação crítica', min: 8, max: 8.9, bg: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-500', icon: Star, iconColor: 'text-emerald-500' },
  { id: 'very_good', label: '7 - 8 (Muito Bons)', sub: 'Ótimas escolhas', min: 7, max: 7.9, bg: 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400', icon: Check, iconColor: 'text-cyan-500' },
  { id: 'good_plus', label: '7+ (Bem Avaliados)', sub: 'Sem erro, só qualidade', min: 7, max: 10, bg: 'bg-blue-500/10 border-blue-500/40 text-blue-500', icon: ThumbsUp, iconColor: 'text-blue-500' },
  { id: 'ok', label: '6 - 7 (Passatempo)', sub: 'Para relaxar e curtir', min: 6, max: 6.9, bg: 'bg-purple-500/10 border-purple-500/40 text-purple-400', icon: Meh, iconColor: 'text-purple-400' },
  { id: 'mid', label: '5 - 6 (Sessão da Tarde)', sub: 'Filmes para desligar', min: 5, max: 5.9, bg: 'bg-gray-500/10 border-gray-500/40 text-gray-400', icon: Film, iconColor: 'text-gray-400' },
  { id: 'trash', label: 'Trash (< 5)', sub: 'Tão ruim que é bom', min: 0, max: 4.9, bg: 'bg-red-500/10 border-red-500/40 text-red-400', icon: Frown, iconColor: 'text-red-500' },
];

// LISTA MANUAL DE GÊNEROS (ATUALIZADA PARA SEPARAR FILMES E SERIES CORRETAMENTE)
// type: 'both' (ambos), 'movie' (só filmes), 'tv' (só series/animes)
const GENRES_LIST = [
    // --- Gêneros Comuns ---
    { id: 16, name: 'Animação', type: 'both' },
    { id: 35, name: 'Comédia', type: 'both' },
    { id: 80, name: 'Crime', type: 'both' },
    { id: 99, name: 'Documentário', type: 'both' },
    { id: 18, name: 'Drama', type: 'both' },
    { id: 10751, name: 'Família', type: 'both' },
    { id: 9648, name: 'Mistério', type: 'both' },
    { id: 37, name: 'Faroeste', type: 'both' },

    // --- Apenas Filmes ---
    { id: 28, name: 'Ação', type: 'movie' },
    { id: 12, name: 'Aventura', type: 'movie' },
    { id: 14, name: 'Fantasia', type: 'movie' },
    { id: 36, name: 'História', type: 'movie' },
    { id: 27, name: 'Terror', type: 'movie' },
    { id: 10402, name: 'Música', type: 'movie' },
    { id: 10749, name: 'Romance', type: 'movie' },
    { id: 878, name: 'Ficção Científica', type: 'movie' },
    { id: 53, name: 'Suspense', type: 'movie' },
    { id: 10752, name: 'Guerra', type: 'movie' },
    { id: 10770, name: 'Cinema TV', type: 'movie' },

    // --- Apenas Séries (Nomenclatura Oficial TMDB) ---
    { id: 10759, name: 'Ação e Aventura', type: 'tv' },
    { id: 10765, name: 'Ficção Científica', type: 'tv' },
    { id: 10768, name: 'Guerra e Política', type: 'tv' },
    { id: 10762, name: 'Infantil', type: 'tv' },
    { id: 10764, name: 'Reality', type: 'tv' },
    { id: 10766, name: 'Novelas', type: 'tv' },
    { id: 10767, name: 'Talk Show', type: 'tv' }
];

// --- VIBES PARA FILMES ---
const MOVIE_VIBES = [
  { id: 'scary', label: 'Não quero dormir', icon: Ghost, color: 'from-gray-900 to-red-950', logic: { with_genres: '27,53' } },
  { id: 'cry', label: 'Quero chorar', icon: CloudRain, color: 'from-blue-900 to-cyan-900', logic: { with_genres: '18,10749' } },
  { id: 'new', label: 'Lançamentos', icon: Calendar, color: 'from-indigo-600 to-blue-700', logic: { date_min: '2023-01-01' } },
  { id: 'mindblow', label: 'Explodir a Mente', icon: Brain, color: 'from-purple-900 to-fuchsia-900', logic: { with_genres: '878,9648' } },
  { id: 'action', label: 'Adrenalina', icon: Flame, color: 'from-orange-800 to-red-700', logic: { with_genres: '28,80' } },
  { id: 'funny', label: 'Rir Besteira', icon: Smile, color: 'from-yellow-600 to-orange-500', logic: { with_genres: '35' } },
  { id: 'date', label: 'Date Night', icon: Heart, color: 'from-pink-700 to-rose-900', logic: { with_genres: '35,10749' } },
  { id: 'zombie', label: 'Zumbis', icon: Skull, color: 'from-green-900 to-emerald-950', logic: { with_keywords: '12377|161261' } },
  { id: 'space', label: 'Espacial', icon: Rocket, color: 'from-slate-900 to-indigo-950', logic: { with_keywords: '3801|9882|4382' } },
  { id: 'classic', label: 'Clássicos', icon: Video, color: 'from-gray-600 to-slate-700', logic: { date_limit: '2000-01-01' } },
  { id: 'short', label: 'Rapidinho', icon: Timer, color: 'from-violet-700 to-fuchsia-800', logic: { 'with_runtime.lte': 90 } },
  { id: 'family', label: 'Família', icon: Users, color: 'from-sky-500 to-blue-600', logic: { with_genres: '10751,16' } },
];

// --- VIBES PARA SÉRIES (RIGOROSAS) ---
const TV_VIBES = [
  // Breaking Bad style: Crime E Drama
  { id: 'marathon', label: 'Maratonar', icon: Play, color: 'from-red-900 to-orange-900', logic: { with_genres: '80,18' } }, 
  
  // Sitcoms: Comédia, <30min, SEM Animação
  { id: 'sitcom', label: 'Sitcoms (Rapidinho)', icon: Coffee, color: 'from-yellow-600 to-orange-500', logic: { with_genres: '35', without_genres: '16', 'with_runtime.lte': 35 } }, 
  
  // Sci-Fi E Mistério (Dark style)
  { id: 'mindblow', label: 'Explodir a Mente', icon: Brain, color: 'from-purple-900 to-fuchsia-900', logic: { with_genres: '10765,9648' } }, 
  
  // Crime E Ação
  { id: 'police', label: 'Policial / Tensão', icon: Siren, color: 'from-blue-900 to-slate-800', logic: { with_genres: '80,10759' } }, 
  
  // Zumbi/Apocalipse
  { id: 'survival', label: 'Sobrevivência', icon: Skull, color: 'from-green-900 to-emerald-950', logic: { with_keywords: '12377|161261|4458' } }, 
  
  // Documentários (Mayday, Alienigenas)
  { id: 'docs', label: 'Documentários', icon: BookOpen, color: 'from-emerald-800 to-teal-900', logic: { with_genres: '99' } },
  
  // Familia
  { id: 'family', label: 'Família', icon: Users, color: 'from-sky-500 to-blue-600', logic: { with_genres: '10751' } },
  
  // Doramas (Ko)
  { id: 'dorama', label: 'Doramas', icon: Globe, color: 'from-pink-500 to-rose-400', logic: { with_original_language: 'ko', with_genres: '18' } },
];

const formatRuntime = (minutes) => {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const getYear = (dateString) => {
  if (!dateString) return 'N/A';
  return dateString.split('-')[0];
};

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [step, setStep] = useState(0); 
  const [mediaType, setMediaType] = useState(''); 
  const [isDoc, setIsDoc] = useState(false);
  const [isAnime, setIsAnime] = useState(false);
  const [ratingTier, setRatingTier] = useState(RATING_TIERS[0]);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedVibe, setSelectedVibe] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [availableProviders, setAvailableProviders] = useState([]);
  const [trailerKey, setTrailerKey] = useState(null); 
  const [showTrailer, setShowTrailer] = useState(false); 
  const [showShare, setShowShare] = useState(false); 
  const [loading, setLoading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [cast, setCast] = useState([]); 
  
  const cardRef = useRef(null);

  const [selectedProviderIds, setSelectedProviderIds] = useState(() => {
    const saved = localStorage.getItem('cinematch_providers');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cinematch_providers', JSON.stringify(selectedProviderIds));
  }, [selectedProviderIds]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500); 
    return () => clearTimeout(timer);
  }, []);

  // --- LÓGICA DE GÊNEROS (Mantida para tradução da API, mas a lista manual tem prioridade visual) ---
  useEffect(() => {
    if ((step === 3 || step === 4) && mediaType) {
      const fetchGenres = async () => {
        try {
          const response = await axios.get(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=pt-BR`);
          
          const translations = {
            "Action & Adventure": "Ação e Aventura",
            "Sci-Fi & Fantasy": "Ficção Científica",
            "War & Politics": "Guerra e Política"
          };

          let fetchedGenres = response.data.genres.map(genre => ({
            ...genre,
            name: translations[genre.name] || genre.name
          }));

          if (isAnime) {
            fetchedGenres = fetchedGenres.filter(g => g.id !== 16); 
          }
          
          setGenres(fetchedGenres);
        } catch (error) {
          console.error("Erro gêneros", error);
        }
      };
      fetchGenres();
    }
  }, [step, mediaType, isAnime]);

  const getGenreNames = (data) => {
    let ids = [];
    if (data.genres) ids = data.genres.map(g => g.id);
    else if (data.genre_ids) ids = data.genre_ids;
    if (!ids.length || !genres.length) return '';
    
    // Procura na lista manual primeiro para garantir nomes corretos de TV
    const names = ids.map(id => {
        const genre = GENRES_LIST.find(g => g.id === id);
        return genre ? genre.name : null;
    }).filter(Boolean);

    return [...new Set(names)].slice(0, 3).join(', ');
  };

  const getRecommendation = async (genreIdOverride = null, ratingOverride = null, vibeOverride = null) => {
    setLoading(true);
    setStep(5);
    setAvailableProviders([]);
    setTrailerKey(null); 
    setCast([]); 

    const genreToUse = genreIdOverride || selectedGenre;
    const ratingToUse = ratingOverride || ratingTier;
    const vibeToUse = genreIdOverride ? null : (vibeOverride || selectedVibe);

    try {
      let endpoint = isDoc ? `${BASE_URL}/discover/movie` : `${BASE_URL}/discover/${mediaType}`;
      
      const params = {
        api_key: API_KEY, language: 'pt-BR', sort_by: 'popularity.desc',
        include_adult: false, include_video: false, page: 1,
        watch_region: 'BR',
        'vote_average.gte': ratingToUse.min,
        'vote_average.lte': ratingToUse.max,
        'vote_count.gte': ratingToUse.min >= 9 ? 5 : 50 
      };

      if (selectedProviderIds.length > 0) params.with_watch_providers = selectedProviderIds.join('|');

      if (vibeToUse) {
         if (vibeToUse.logic.with_genres) params.with_genres = vibeToUse.logic.with_genres;
         if (vibeToUse.logic.without_genres) params.without_genres = vibeToUse.logic.without_genres;
         if (vibeToUse.logic.with_keywords) params.with_keywords = vibeToUse.logic.with_keywords;
         if (vibeToUse.logic.with_original_language) params.with_original_language = vibeToUse.logic.with_original_language;
         if (vibeToUse.logic['with_runtime.lte']) params['with_runtime.lte'] = vibeToUse.logic['with_runtime.lte'];
         
         if (vibeToUse.logic.date_limit) {
            if (mediaType === 'movie') params['primary_release_date.lte'] = vibeToUse.logic.date_limit;
            else params['first_air_date.lte'] = vibeToUse.logic.date_limit;
         }
         if (vibeToUse.logic.date_min) {
            if (mediaType === 'movie') params['primary_release_date.gte'] = vibeToUse.logic.date_min;
            else params['first_air_date.gte'] = vibeToUse.logic.date_min;
         }
      } else {
         if (isDoc) params.with_genres = '99'; 
         else if (isAnime) {
            params.with_original_language = 'ja'; 
            params.with_genres = '16'; 
            if (genreToUse && genreToUse !== 'any') params.with_genres += `,${genreToUse}`;
         } else {
            // Agora usamos diretamente o ID, pois a lista já contem os IDs corretos de TV
            if (genreToUse && genreToUse !== 'any') params.with_genres = genreToUse;
         }
      }

      const firstRes = await axios.get(endpoint, { params });
      let totalPages = firstRes.data.total_pages;
      
      if (totalPages === 0 || firstRes.data.results.length === 0) {
        setRecommendation(null);
        setLoading(false);
        return;
      }

      const maxPagesSearch = (isDoc || ratingToUse.min >= 8) ? 15 : 40;
      totalPages = Math.min(totalPages, maxPagesSearch);
      
      params.page = Math.floor(Math.random() * totalPages) + 1;
      const response = await axios.get(endpoint, { params });
      const results = response.data.results;

      if (results.length > 0) {
        const randomPick = results[Math.floor(Math.random() * results.length)];
        const detailEndpoint = isDoc ? 'movie' : mediaType;
        
        try {
            const detailsRes = await axios.get(`${BASE_URL}/${detailEndpoint}/${randomPick.id}?api_key=${API_KEY}&language=pt-BR`);
            setRecommendation(detailsRes.data);
        } catch (e) {
            setRecommendation(randomPick);
        }

        const providerRes = await axios.get(`${BASE_URL}/${detailEndpoint}/${randomPick.id}/watch/providers?api_key=${API_KEY}`);
        const flatrate = providerRes.data.results?.BR?.flatrate || [];
        const ads = providerRes.data.results?.BR?.ads || [];
        const allOptions = [...flatrate, ...ads];
        
        const uniqueProviders = [];
        const seenBrands = new Set();
        allOptions.forEach(p => {
          const name = p.provider_name.toLowerCase();
          if (name.includes('channel')) return; 
          let brand = null;
          if (name.includes('netflix')) brand = 'netflix';
          else if (name.includes('prime') || name.includes('amazon')) brand = 'amazon';
          else if (name.includes('disney')) brand = 'disney';
          else if (name.includes('max') || name.includes('hbo')) brand = 'max';
          else if (name.includes('crunchyroll')) brand = 'crunchyroll';
          else if (name.includes('globo')) brand = 'globo';
          else if (name.includes('apple')) brand = 'apple';
          else if (name.includes('telecine')) brand = 'telecine';
          else if (name.includes('paramount')) brand = 'paramount';
          else if (name.includes('pluto')) brand = 'pluto';
          else brand = name; 
          if (brand && !seenBrands.has(brand)) {
            seenBrands.add(brand);
            uniqueProviders.push(p);
          }
        });
        setAvailableProviders(uniqueProviders);

        try {
            const videoResPt = await axios.get(`${BASE_URL}/${detailEndpoint}/${randomPick.id}/videos?api_key=${API_KEY}&language=pt-BR`);
            let trailer = videoResPt.data.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
            if (!trailer) {
                const videoResEn = await axios.get(`${BASE_URL}/${detailEndpoint}/${randomPick.id}/videos?api_key=${API_KEY}&language=en-US`);
                trailer = videoResEn.data.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
            }
            if (trailer) setTrailerKey(trailer.key);
        } catch (err) {
            console.error("Erro ao buscar trailer", err);
        }

        try {
            const creditsRes = await axios.get(`${BASE_URL}/${detailEndpoint}/${randomPick.id}/credits?api_key=${API_KEY}&language=pt-BR`);
            if (creditsRes.data.cast) {
                setCast(creditsRes.data.cast.slice(0, 4)); 
            }
        } catch (err) {
            console.error("Erro ao buscar elenco", err);
        }

      } else {
        setRecommendation(null);
      }
    } catch (error) {
      console.error(error);
      setRecommendation(null);
    } finally {
      setTimeout(() => setLoading(false), 800); 
    }
  };

  const handleShareCard = async () => {
    if (!cardRef.current || isSharing) return;
    setIsSharing(true);

    try {
        const canvas = await html2canvas(cardRef.current, {
            useCORS: true, 
            backgroundColor: null,
            scale: 2 
        });
        
        canvas.toBlob(async (blob) => {
            if (!blob) {
                alert("Erro ao criar a imagem.");
                setIsSharing(false);
                return;
            }

            const file = new File([blob], `cinematch-${recommendation.id}.png`, { type: 'image/png' });
            
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                try {
                    await navigator.share({
                        files: [file],
                        title: 'CineMatch',
                        text: `Bora assistir ${recommendation.title || recommendation.name}?`
                    });
                } catch (e) {
                    console.log("Compartilhamento cancelado");
                }
            } else {
                const link = document.createElement('a');
                link.href = canvas.toDataURL();
                link.download = `cinematch-${recommendation.id}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        }, 'image/png');
    } catch (error) {
        console.error("Erro no processo", error);
    } finally {
        setIsSharing(false);
    }
  };

  const resetApp = () => {
    setStep(0); setMediaType(''); setIsDoc(false); setIsAnime(false);
    setSelectedGenre(''); setSelectedVibe(null); setRecommendation(null); setAvailableProviders([]);
    setRatingTier(RATING_TIERS[0]);
    setCast([]);
  };

  const selectMovie = () => { setMediaType('movie'); setIsDoc(false); setIsAnime(false); setStep(2); };
  const selectTV = () => { setMediaType('tv'); setIsDoc(false); setIsAnime(false); setStep(2); };
  const selectAnime = () => { setMediaType('tv'); setIsDoc(false); setIsAnime(true); setStep(2); };
  const selectDoc = () => { setMediaType('movie'); setIsDoc(true); setIsAnime(false); setStep(2); };

  const toggleProvider = (id) => {
    if (selectedProviderIds.includes(id)) {
      setSelectedProviderIds(selectedProviderIds.filter(pid => pid !== id));
    } else {
      setSelectedProviderIds([...selectedProviderIds, id]);
    }
  };

  const selectAllProviders = () => {
    if (selectedProviderIds.length === ALL_PROVIDERS.length) {
      setSelectedProviderIds([]);
    } else {
      setSelectedProviderIds(ALL_PROVIDERS.map(p => p.id));
    }
  };

  const handleRatingSelection = (tier) => {
    setRatingTier(tier);
    if (isDoc) {
      getRecommendation(null, tier);
    } else {
      setStep(4);
    }
  };

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -20 }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 md:p-6 overflow-hidden bg-[#050505]">
      
      <motion.div 
        className="absolute inset-0 pointer-events-none" 
        initial={{ opacity: 0 }}
        animate={{ opacity: showSplash ? 0 : 1 }} 
        transition={{ duration: 2 }}
      >
        <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-blob animation-delay-2000"></div>
      </motion.div>

      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#050505]"
          >
            <div className="w-64 h-auto">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 254.59 126.45">
                <defs>
                  <linearGradient id="grad1" x1="-5.58" y1="36.19" x2="103.03" y2="78.45" gradientUnits="userSpaceOnUse"><stop offset=".15" stopColor="#4f1a75"/><stop offset="1" stopColor="#c34a82"/></linearGradient>
                  <linearGradient id="grad2" x1="217.47" y1="25.59" x2="246.16" y2="123.58" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4f1a75"/><stop offset=".46" stopColor="#c34a82"/></linearGradient>
                  <linearGradient id="grad3" x1="45.25" y1="107.04" x2="174.06" y2="3.91" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4f1a75"/><stop offset=".15" stopColor="#6a1777"/><stop offset=".98" stopColor="#c34a82"/></linearGradient>
                  <linearGradient id="grad4" x1="172.35" y1="120.03" x2="220.86" y2="-1.51" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#c13d80"/><stop offset=".85" stopColor="#c44c83"/></linearGradient>
                  <linearGradient id="grad5" x1="151.57" y1="30.65" x2="179.48" y2="125.97" gradientUnits="userSpaceOnUse"><stop offset=".15" stopColor="#4f1a75"/><stop offset=".94" stopColor="#c34a82"/></linearGradient>
                </defs>
                <g>
                  <path fill="url(#grad1)" d="M101.78,12.41c-1.36-2.04-11.4-7.66-22.98-10.72C74,.42,69.58-.05,65.02,0c-6.44.07-13.61.77-22.07,3.06-14.47,3.91-22.83,12.44-28.49,18.88-5.26,6-9.53,12.43-13.11,29.11-1.87,8.72-1.63,15.83-.31,22.71,1.21,6.28,3.27,12.35,6.6,19.51,6.98,14.98,21.72,23.02,27.06,26.04,4.42,2.5,17.49,8.32,35.39,6.93-.52-.09-15.4-2.81-24.03-10.45-8.36-7.4-12.51-14.36-16.28-24.64-3.82-10.43-1.03-26.87-1.03-26.87h.02c0,.05,0,.11.01.17-.23-7.17,1.78-14.6,6.26-21.23,8.51-12.6,24.17-14.64,32.68-14.13s14.06,5.8,19.91,9.02c5.43,2.98,9.36-3.06,9.36-3.06,0,0,4.77-11.4,5.96-14.81,1.19-3.4.17-5.79-1.19-7.83ZM96.03,20.83s-2,3.62-3.74,7.32c-1.74,3.7-5.4,1.96-5.4,1.96,0,0-5.15-2.94-7.87-4.64-2.72-1.7-1.02-5.57-1.02-5.57l4.51-8.13c2.04-2.21,5.74,0,5.74,0,0,0,4.17,2.47,6.81,4.09,2.64,1.62.98,4.98.98,4.98Z"/>
                  <path fill="url(#grad2)" d="M254.12,109.43l-11.06-50.21s-3.53-17.87-7.96-32.68h0s-1.99-1.98-4.75-3.3c-2.77-1.32-6.13.34-8.34,1.87s-4.6,7.49-6.72,13.79c-2.13,6.3-3.12,13.84-3.12,13.84h0s0,0,0,0c.86-.27,1.63.86,1.63.86,0,0,11.57,56.85,13.45,64.51,1.95,7.98,9.36,6.98,9.36,6.98,0,0,3.4-.17,11.91-2.21,8.51-2.04,5.62-13.45,5.62-13.45ZM227.71,95.33s-.9-5.86-1.27-9.05c-.36-3.19,3.73-4.27,3.73-4.27l9.17-1.52c3,.22,3.57,4.5,3.57,4.5,0,0,.66,4.8,1.04,7.87.38,3.07-3.29,3.86-3.29,3.86,0,0-4.08.68-8.06,1.62-3.98.94-4.89-3.01-4.89-3.01ZM245.45,117.01s-4.08.68-8.06,1.62-4.89-3.01-4.89-3.01c0,0-.9-5.86-1.27-9.05-.36-3.19,3.73-4.27,3.73-4.27l9.17-1.52c3,.22,3.57,4.5,3.57,4.5,0,0,.66,4.8,1.04,7.87.38,3.07-3.29,3.86-3.29,3.86Z"/>
                  <path fill="url(#grad3)" d="M146.03,37.46s1.11-3.65,4.3-8.03c3.19-4.38,6.81-6,6.81-6,0,0,2.74-1.66,6.68-.98,1.23.21,2.74.71,3.01,2.03-.18-.94-.37-1.82-.56-2.64-1.33-5.64-2.52-9.27-4.58-11.64-20.65-23.73-38.88,5.02-40.51,8.85-4.85,11.38-7.83,28.26-15.49,46.98-7.66,18.72-11.91,23.83-26.55,29.62-14.44,5.71-29.62-1.19-29.62-1.19,0,0-7.52-1.79-14.81-12.09-3.74-5.29-5.75-11.59-5.92-18.1h-.02s-2.79,16.45,1.03,26.88c3.77,10.28,7.91,17.23,16.28,24.64,8.64,7.65,23.56,10.36,24.03,10.45,3-.23,6.12-.67,9.37-1.31,20.09-3.95,24.95-8.41,33.64-17.39,1.13-1.17,2.33-3.02,3.63-4.57,10.24-12.15,20.6-43.74,22.81-50.43.61-1.84,1.21-2.66,1.75-2.89l4.72-12.19Z"/>
                  <path fill="url(#grad4)" d="M212.15,52.74s1-7.54,3.12-13.84c2.13-6.3,4.51-12.26,6.72-13.79s5.57-3.19,8.34-1.87c2.77,1.32,4.75,3.3,4.75,3.3l.03.02c-2.45-8.19-5.16-15.44-7.71-18.23-14.28-15.64-28.09-5.79-33.87,2.21s-12.09,52.43-13.79,54.98c-.82,1.22-1.67,1.43-2.34,1.31h0s-4.08,19.35-6.76,25.65-4.72,8.38-4.72,8.38c0,0-2.6,3.4-5.91,2.68-3.06-.67-4.89-3.08-5.15-3.45,2.5,8.02,3.53,11.54,5.31,15.13,2.33,4.7,6.3,10.38,18.04,10.72,11.74.34,18.21-14.13,20.26-20.09s10.89-45.11,12.09-50.21c.46-1.97,1.05-2.72,1.59-2.9h0Z"/>
                  <path fill="url(#grad5)" d="M154.88,100.2s0-.07-.02-.11c.27.37,2.09,2.79,5.15,3.45,3.32.72,5.91-2.68,5.91-2.68,0,0,2.04-2.09,4.72-8.38s6.76-25.64,6.76-25.64h0c-.74-.12-1.25-.63-1.25-.63,0,0-6.81-28.43-9.19-41.02-.05-.28-.11-.55-.16-.82,0,.04.01.08.02.12-.26-1.33-1.78-1.82-3.01-2.03-3.94-.68-6.68.98-6.68.98,0,0-3.62,1.62-6.81,6-3.19,4.38-4.3,8.03-4.3,8.03l-4.72,12.19s0,0,0,0c1.43-.62,2.51,2.89,2.51,2.89,0,0,5.96,25.91,8,36.13.72,3.6,1.86,7.67,3.06,11.53Z"/>
                </g>
              </svg>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="z-10 w-full max-w-5xl">
        <AnimatePresence mode='wait'>
          
          {/* APLICATIVO PRINCIPAL */}
          {!showSplash && (
            <motion.div key="main-app" className="w-full">
              
              {/* STEP 0: HOME */}
              {step === 0 && (
                <motion.div 
                  key="step0" 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: 1.5, duration: 1.5 }}
                  className="text-center space-y-8 py-10"
                >
                  <div className="space-y-4">
                    <div className="inline-block px-4 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-gray-400 mb-4">
                      Feito com 💜 por Gustavo
                    </div>
                    <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-white drop-shadow-2xl">
                      CINE<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">MATCH</span>
                    </h1>
                    <p className="text-gray-400 text-lg md:text-xl max-w-lg mx-auto">
                      A ferramenta definitiva. Escolha seus streamings, defina a nota e descubra joias escondidas.
                    </p>
                  </div>
                  <button 
                    onClick={() => setStep(1)}
                    className="group relative inline-flex items-center justify-center px-8 py-5 font-bold transition-all duration-200 bg-white text-black font-lg rounded-full hover:bg-gray-200 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.3)]"
                  >
                    <span>Começar Agora</span>
                    <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform"/>
                  </button>
                </motion.div>
              )}

              {/* STEP 1: TIPO DE MÍDIA */}
              {step === 1 && (
                <motion.div key="step1" initial="initial" animate="in" exit="out" variants={fadeUp} className="w-full">
                  <div className="flex items-center justify-between mb-8">
                    <button onClick={resetApp} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"><Home size={20}/></button>
                    <h2 className="text-2xl font-bold text-white">O que vamos assistir?</h2>
                    <div className="w-10"></div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <button onClick={selectMovie} className="group relative h-56 bg-gray-900 rounded-3xl border border-white/10 p-6 flex flex-col justify-end overflow-hidden transition-all duration-300 hover:border-purple-500 hover:shadow-2xl hover:-translate-y-1">
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"/>
                      <Film className="absolute top-6 right-6 text-gray-700 w-16 h-16 transition-colors group-hover:text-purple-400" />
                      <span className="relative z-20 text-2xl font-bold text-white mb-1">Filme</span>
                      <span className="relative z-20 text-sm text-gray-500">Cinema em casa</span>
                    </button>

                    <button onClick={selectTV} className="group relative h-56 bg-gray-900 rounded-3xl border border-white/10 p-6 flex flex-col justify-end overflow-hidden transition-all duration-300 hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1">
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"/>
                      <Tv className="absolute top-6 right-6 text-gray-700 w-16 h-16 transition-colors group-hover:text-blue-400" />
                      <span className="relative z-20 text-2xl font-bold text-white mb-1">Série</span>
                      <span className="relative z-20 text-sm text-gray-500">Para maratonar</span>
                    </button>

                    <button onClick={selectAnime} className="group relative h-56 bg-gray-900 rounded-3xl border border-white/10 p-6 flex flex-col justify-end overflow-hidden transition-all duration-300 hover:border-pink-500 hover:shadow-2xl hover:-translate-y-1">
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"/>
                      <Sparkles className="absolute top-6 right-6 text-gray-700 w-16 h-16 transition-colors group-hover:text-pink-400" />
                      <span className="relative z-20 text-2xl font-bold text-white mb-1">Anime</span>
                      <span className="relative z-20 text-sm text-gray-500">Japão & Animação</span>
                    </button>

                    <button onClick={selectDoc} className="group relative h-56 bg-gray-900 rounded-3xl border border-white/10 p-6 flex flex-col justify-end overflow-hidden transition-all duration-300 hover:border-emerald-500 hover:shadow-2xl hover:-translate-y-1">
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"/>
                      <FileVideo className="absolute top-6 right-6 text-gray-700 w-16 h-16 transition-colors group-hover:text-emerald-400" />
                      <span className="relative z-20 text-2xl font-bold text-white mb-1">Doc</span>
                      <span className="relative z-20 text-sm text-gray-500">Fatos reais</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: STREAMINGS */}
              {step === 2 && (
                <motion.div key="step2" initial="initial" animate="in" exit="out" variants={fadeUp} className="w-full">
                  <div className="flex items-center justify-between mb-8">
                    <button onClick={() => setStep(1)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white">Voltar</button>
                    <h2 className="text-2xl font-bold text-white">Quais você assina?</h2>
                    <div className="w-10"></div>
                  </div>

                  <div className="flex justify-between items-center mb-6 px-2">
                    <button onClick={selectAllProviders} className="text-sm text-purple-400 hover:text-purple-300 font-medium">
                        {selectedProviderIds.length === ALL_PROVIDERS.length ? 'Desmarcar Todos' : 'Marcar Todos'}
                    </button>
                    <span className="text-sm text-gray-500">
                        {selectedProviderIds.length === 0 ? 'Buscando em TODOS (Grátis + Pagos)' : `${selectedProviderIds.length} selecionados`}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-8">
                    {ALL_PROVIDERS.map(provider => {
                        const isSelected = selectedProviderIds.includes(provider.id);
                        return (
                            <button
                                key={provider.id}
                                onClick={() => toggleProvider(provider.id)}
                                className={`relative h-24 rounded-xl border flex flex-col items-center justify-center p-2 transition-all duration-200 overflow-hidden shadow-lg
                                    ${isSelected ? 'scale-105 ring-2 ring-white z-10' : 'opacity-60 grayscale hover:grayscale-0 hover:opacity-100 hover:scale-105 border-white/10'}
                                    ${provider.color}
                                `}
                            >
                                <span className={`relative z-10 font-bold`}>{provider.name}</span>
                                {isSelected && <div className="absolute top-2 right-2 bg-white rounded-full p-0.5"><Check size={12} className="text-black"/></div>}
                            </button>
                        )
                    })}
                  </div>

                  <button 
                    onClick={() => setStep(3)}
                    className="w-full py-5 bg-white text-black font-bold rounded-2xl hover:bg-gray-200 transition-all shadow-lg text-lg flex items-center justify-center gap-2"
                  >
                    Continuar <ChevronRight size={20}/>
                  </button>
                </motion.div>
              )}

              {/* STEP 3: NOTA */}
              {step === 3 && (
                <motion.div key="step3" initial="initial" animate="in" exit="out" variants={fadeUp}>
                  <div className="flex items-center justify-between mb-8">
                    <button onClick={() => setStep(2)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white">Voltar</button>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Filter size={20}/> Qual a nota?</h2>
                    <div className="w-10"></div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
                    {RATING_TIERS.map((tier, index) => {
                      const isFullWidth = tier.id === 'any';
                      return (
                        <button
                          key={tier.id}
                          onClick={() => handleRatingSelection(tier)}
                          className={`group relative p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] flex items-center gap-4 overflow-hidden
                            ${tier.bg}
                            ${isFullWidth ? 'col-span-full justify-center py-6 text-xl' : 'border-white/10'}
                          `}
                        >
                          <div className={`p-2 rounded-full ${isFullWidth ? 'bg-black/10' : 'bg-black/20'}`}>
                            <tier.icon size={24} className={tier.iconColor} />
                          </div>
                          <div className={`${isFullWidth ? 'text-center' : 'text-left'}`}>
                            <span className="block font-bold">{tier.label}</span>
                            <span className="text-xs opacity-70 block">{tier.sub}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 4: GÊNEROS E VIBES */}
              {step === 4 && (
                <motion.div key="step4" initial="initial" animate="in" exit="out" variants={fadeUp}>
                  <div className="flex items-center justify-between mb-8">
                    <button onClick={() => setStep(3)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white">Voltar</button>
                    <h2 className="text-2xl font-bold text-white">Escolha o gênero</h2>
                    <div className="w-10"></div>
                  </div>

                  {/* VIBES: APENAS PARA FILMES E SERIES */}
                  {!isDoc && !isAnime && (
                    <div className="mb-10">
                      <div className="flex items-center gap-2 mb-4 text-gray-400 text-sm uppercase tracking-wider font-bold px-1">
                        <Sparkles size={16} className="text-yellow-500" /> Escolha pela Vibe
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {(mediaType === 'tv' ? TV_VIBES : MOVIE_VIBES).map((vibe) => (
                          <button
                            key={vibe.id}
                            onClick={() => { setSelectedVibe(vibe); getRecommendation(null, null, vibe); }}
                            className={`relative h-16 rounded-xl px-4 flex items-center gap-3 overflow-hidden transition-all hover:scale-105 bg-gradient-to-br ${vibe.color} border border-white/5`}
                          >
                            <div className="p-1.5 bg-black/20 rounded-full shrink-0">
                              <vibe.icon className="text-white" size={18} />
                            </div>
                            <span className="text-white font-bold text-sm leading-tight text-left">{vibe.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => getRecommendation('any')}
                    className="w-full mb-8 py-5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl font-bold text-white text-xl hover:brightness-110 transition-all shadow-lg flex items-center justify-center gap-3"
                  >
                    <Shuffle size={24} /> Surpreenda-me (Qualquer Gênero)
                  </button>

                  <div className="mb-2 text-gray-400 text-sm uppercase tracking-wider font-bold px-1">
                    Ou pelo gênero clássico
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    {GENRES_LIST.filter((genre) => {
                      if (mediaType === 'tv' || isAnime) {
                        if (isAnime && genre.id === 16) return false; // Remove Animação duplicada se for Anime
                        return genre.type === 'tv' || genre.type === 'both';
                      }
                      return genre.type === 'movie' || genre.type === 'both';
                    }).map((genre) => (
                      <button
                        key={genre.id}
                        onClick={() => {
                            setSelectedGenre(genre.id);
                            getRecommendation(genre.id);
                        }}
                        className="px-6 py-3 bg-white/5 hover:bg-white/20 border border-white/10 rounded-full text-sm font-medium transition-all hover:scale-105 hover:border-white/40 text-white"
                      >
                        {genre.name}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* STEP 5: RESULTADO */}
              {step === 5 && (
                <motion.div key="step5" initial="initial" animate="in" exit="out" variants={fadeUp} className="w-full">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 min-h-[500px]">
                      <div className="relative w-24 h-24 mb-8">
                        <div className="absolute inset-0 rounded-full border-t-4 border-r-4 border-purple-500 animate-spin"></div>
                        <div className="absolute inset-2 rounded-full border-t-4 border-l-4 border-blue-500 animate-spin animation-delay-2000"></div>
                      </div>
                      <p className="text-2xl font-light text-white animate-pulse">
                        {isDoc ? 'Revirando os arquivos...' : 'Consultando catálogos...'}
                      </p>
                    </div>
                  ) : recommendation ? (
                    <div className="relative w-full bg-[#0a0a0a] rounded-[2rem] overflow-hidden shadow-2xl border border-white/10">
                      
                      {/* Backdrop */}
                      <div className="absolute inset-0 h-[60%] md:h-full">
                        <img 
                          src={recommendation.backdrop_path ? `${BACKDROP_URL}${recommendation.backdrop_path}` : `${IMAGE_URL}${recommendation.poster_path}`} 
                          className="w-full h-full object-cover opacity-40 blur-sm mask-image-gradient"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/90 to-transparent"></div>
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/60 to-transparent"></div>
                      </div>

                      {/* Conteúdo */}
                      <div className="relative z-10 p-6 md:p-12 flex flex-col md:flex-row gap-8 md:gap-12 items-start">
                        
                        {/* Poster */}
                        <div className="shrink-0 mx-auto md:mx-0">
                          <img 
                            src={recommendation.poster_path ? `${IMAGE_URL}${recommendation.poster_path}` : 'https://via.placeholder.com/300x450'} 
                            alt={recommendation.title}
                            className="w-56 md:w-72 rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 w-full text-white">
                          
                          {/* Metadados Superiores */}
                          <div className="flex flex-wrap items-center gap-3 mb-2 text-sm font-medium">
                            <span className={`flex items-center gap-1 px-3 py-1 rounded-lg border 
                              ${recommendation.vote_average >= 7 ? 'bg-green-500/20 text-green-400 border-green-500/30' : 
                                recommendation.vote_average >= 5 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' : 
                                'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                              <Star size={14} fill="currentColor"/> {recommendation.vote_average?.toFixed(1) || '0.0'}
                            </span>
                            <span className="px-3 py-1 bg-white/10 text-white rounded-lg border border-white/10">
                              {getYear(recommendation.release_date || recommendation.first_air_date)}
                            </span>
                            
                            {/* DADOS EXTRAS */}
                            {(mediaType === 'movie' || isDoc) && recommendation.runtime > 0 && (
                              <span className="px-3 py-1 bg-white/10 text-white rounded-lg border border-white/10 flex items-center gap-1">
                                <Clock size={14} />
                                {formatRuntime(recommendation.runtime)}
                              </span>
                            )}

                            {(mediaType === 'tv' || isAnime) && (
                              <span className="px-3 py-1 bg-white/10 text-white rounded-lg border border-white/10 flex items-center gap-1">
                                <Layers size={14} />
                                {recommendation.number_of_seasons} Temp.
                                {recommendation.number_of_episodes ? ` • ${recommendation.number_of_episodes} Eps.` : ''}
                              </span>
                            )}
                            
                            {isAnime && <span className="px-3 py-1 bg-pink-500/20 text-pink-300 border border-pink-500/30 rounded-lg">Anime</span>}
                            {isDoc && <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg">Documentário</span>}
                            
                            {/* Ícones de Streaming */}
                            {availableProviders.length > 0 && (
                              <div className="flex items-center gap-2 pl-2 border-l border-white/20">
                                {availableProviders.slice(0, 5).map(provider => (
                                  <img 
                                    key={provider.provider_id}
                                    src={`${LOGO_URL}${provider.logo_path}`} 
                                    alt={provider.provider_name}
                                    title={provider.provider_name}
                                    className="w-8 h-8 rounded-md border border-white/20 bg-white"
                                  />
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Gênero em Texto */}
                          <div className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2 flex items-center gap-2">
                            <Info size={14} /> {getGenreNames(recommendation) || "Gênero Variado"}
                          </div>

                          {/* ELENCO PRINCIPAL (NOVO - Fotos e nomes menores) */}
                          {cast.length > 0 && (
                            <div className="flex gap-4 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                                {cast.map(actor => (
                                    <div key={actor.id} className="flex flex-col items-center w-14 shrink-0"> 
                                        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/20 mb-1"> 
                                            {actor.profile_path ? (
                                                <img 
                                                    src={`${LOGO_URL}${actor.profile_path}`} 
                                                    className="w-full h-full object-cover" 
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                                                    <User size={16} className="text-gray-400" />
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-[9px] text-center text-gray-300 leading-tight line-clamp-2">{actor.name}</span>
                                    </div>
                                ))}
                            </div>
                          )}
                          
                          <h2 className="text-3xl md:text-5xl font-black text-white leading-tight mb-4">
                            {recommendation.title || recommendation.name}
                          </h2>
                          
                          {/* Sinopse Completa */}
                          <div className="mb-8">
                            <p className="text-gray-300 text-base md:text-lg leading-relaxed max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                              {recommendation.overview || "Sinopse indisponível no momento para este título."}
                            </p>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-4">
                            {trailerKey ? (
                              <button 
                                onClick={() => setShowTrailer(true)}
                                className="px-8 py-4 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2 shadow-lg"
                              >
                                <Play size={20} fill="currentColor"/> Ver Trailer
                              </button>
                            ) : (
                              <a 
                                href={`https://www.google.com/search?q=assistir+${recommendation.title || recommendation.name}+online`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 shadow-lg"
                              >
                                <Play size={20} fill="currentColor"/> Assistir
                              </a>
                            )}

                            {/* BOTÃO DE COMPARTILHAR */}
                            <button 
                              onClick={() => setShowShare(true)}
                              className="px-6 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-lg"
                            >
                              <Share2 size={20} />
                            </button>
                            
                            <button 
                              onClick={() => getRecommendation()} 
                              className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl transition-colors border border-white/10 flex items-center justify-center gap-2"
                            >
                              <RotateCcw size={20}/> Tentar Outro
                            </button>
                          </div>

                          <button 
                            onClick={resetApp}
                            className="mt-8 text-gray-500 hover:text-white flex items-center gap-2 text-sm transition-colors"
                          >
                            <Home size={16}/> Voltar para o início
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 max-w-2xl mx-auto">
                      <Filter size={40} className="mx-auto text-gray-500 mb-4"/>
                      <h3 className="text-2xl font-bold text-white mb-2">Nenhum título encontrado.</h3>
                      <p className="text-xl text-gray-400 mb-8 px-4">
                        {ratingTier && ratingTier.min >= 9 
                          ? 'Títulos com nota 9+ são raríssimos. Tente baixar a nota para 7+ ou 8+.' 
                          : 'Tente mudar o gênero ou ampliar a faixa de nota.'}
                      </p>
                      <button onClick={resetApp} className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-lg">
                        Tentar Diferente
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}

          {/* MODAL DE TRAILER */}
          {showTrailer && trailerKey && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
              onClick={() => setShowTrailer(false)}
            >
              <div className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                <button 
                  onClick={() => setShowTrailer(false)}
                  className="absolute top-4 right-4 z-10 p-2 bg-black/50 text-white rounded-full hover:bg-white/20 transition-colors"
                >
                  <X size={24} />
                </button>
                <iframe 
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`} 
                  title="Trailer" 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              </div>
            </motion.div>
          )}

          {/* MODAL DE COMPARTILHAR - FIX DE SCROLL E VISIBILIDADE */}
          {showShare && recommendation && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-sm overflow-y-auto" // Scroll na tela toda
            >
              <div 
                className="min-h-screen flex items-center justify-center p-4" // Centraliza mas permite scroll
                onClick={() => setShowShare(false)}
              >
                <div className="w-full max-w-sm flex flex-col items-center gap-4 relative" onClick={(e) => e.stopPropagation()}>
                  
                  {/* Botão X para fechar (ABSOLUTO DENTRO DO CARD - FIX MOBILE) */}
                  <div className="absolute top-2 right-2 z-50">
                    <button 
                      onClick={() => setShowShare(false)}
                      className="p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors backdrop-blur-md border border-white/10"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* ÁREA DO CARD PARA PRINT */}
                  <div 
                    ref={cardRef} 
                    className="bg-[#050505] w-full aspect-[9/16] rounded-3xl overflow-hidden relative border border-white/10 flex flex-col items-center justify-between p-8 shadow-2xl"
                  >
                    {/* BLOBS INTERNOS PARA O PRINT */}
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute top-0 -left-10 w-64 h-64 bg-purple-600 rounded-full mix-blend-screen filter blur-[80px] opacity-40"></div>
                      <div className="absolute bottom-0 -right-10 w-64 h-64 bg-blue-600 rounded-full mix-blend-screen filter blur-[80px] opacity-40"></div>
                    </div>

                    {/* CABEÇALHO COM LOGO SVG */}
                    <div className="relative z-10 w-24 flex flex-col items-center mt-4">
                      <svg className="w-full h-auto drop-shadow-lg mb-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 254.59 126.45">
                          <defs>
                          <linearGradient id="grad1" x1="-5.58" y1="36.19" x2="103.03" y2="78.45" gradientUnits="userSpaceOnUse"><stop offset=".15" stopColor="#4f1a75"/><stop offset="1" stopColor="#c34a82"/></linearGradient>
                          <linearGradient id="grad2" x1="217.47" y1="25.59" x2="246.16" y2="123.58" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4f1a75"/><stop offset=".46" stopColor="#c34a82"/></linearGradient>
                          <linearGradient id="grad3" x1="45.25" y1="107.04" x2="174.06" y2="3.91" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4f1a75"/><stop offset=".15" stopColor="#6a1777"/><stop offset=".98" stopColor="#c34a82"/></linearGradient>
                          <linearGradient id="grad4" x1="172.35" y1="120.03" x2="220.86" y2="-1.51" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#c13d80"/><stop offset=".85" stopColor="#c44c83"/></linearGradient>
                          <linearGradient id="grad5" x1="151.57" y1="30.65" x2="179.48" y2="125.97" gradientUnits="userSpaceOnUse"><stop offset=".15" stopColor="#4f1a75"/><stop offset=".94" stopColor="#c34a82"/></linearGradient>
                          </defs>
                          <g>
                          <path fill="url(#grad1)" d="M101.78,12.41c-1.36-2.04-11.4-7.66-22.98-10.72C74,.42,69.58-.05,65.02,0c-6.44.07-13.61.77-22.07,3.06-14.47,3.91-22.83,12.44-28.49,18.88-5.26,6-9.53,12.43-13.11,29.11-1.87,8.72-1.63,15.83-.31,22.71,1.21,6.28,3.27,12.35,6.6,19.51,6.98,14.98,21.72,23.02,27.06,26.04,4.42,2.5,17.49,8.32,35.39,6.93-.52-.09-15.4-2.81-24.03-10.45-8.36-7.4-12.51-14.36-16.28-24.64-3.82-10.43-1.03-26.87-1.03-26.87h.02c0,.05,0,.11.01.17-.23-7.17,1.78-14.6,6.26-21.23,8.51-12.6,24.17-14.64,32.68-14.13s14.06,5.8,19.91,9.02c5.43,2.98,9.36-3.06,9.36-3.06,0,0,4.77-11.4,5.96-14.81,1.19-3.4.17-5.79-1.19-7.83ZM96.03,20.83s-2,3.62-3.74,7.32c-1.74,3.7-5.4,1.96-5.4,1.96,0,0-5.15-2.94-7.87-4.64-2.72-1.7-1.02-5.57-1.02-5.57l4.51-8.13c2.04-2.21,5.74,0,5.74,0,0,0,4.17,2.47,6.81,4.09,2.64,1.62.98,4.98.98,4.98Z"/>
                          <path fill="url(#grad2)" d="M254.12,109.43l-11.06-50.21s-3.53-17.87-7.96-32.68h0s-1.99-1.98-4.75-3.3c-2.77-1.32-6.13.34-8.34,1.87s-4.6,7.49-6.72,13.79c-2.13,6.3-3.12,13.84-3.12,13.84h0s0,0,0,0c.86-.27,1.63.86,1.63.86,0,0,11.57,56.85,13.45,64.51,1.95,7.98,9.36,6.98,9.36,6.98,0,0,3.4-.17,11.91-2.21,8.51-2.04,5.62-13.45,5.62-13.45ZM227.71,95.33s-.9-5.86-1.27-9.05c-.36-3.19,3.73-4.27,3.73-4.27l9.17-1.52c3,.22,3.57,4.5,3.57,4.5,0,0,.66,4.8,1.04,7.87.38,3.07-3.29,3.86-3.29,3.86,0,0-4.08.68-8.06,1.62-3.98.94-4.89-3.01-4.89-3.01ZM245.45,117.01s-4.08.68-8.06,1.62-4.89-3.01-4.89-3.01c0,0-.9-5.86-1.27-9.05-.36-3.19,3.73-4.27,3.73-4.27l9.17-1.52c3,.22,3.57,4.5,3.57,4.5,0,0,.66,4.8,1.04,7.87.38,3.07-3.29,3.86-3.29,3.86Z"/>
                          <path fill="url(#grad3)" d="M146.03,37.46s1.11-3.65,4.3-8.03c3.19-4.38,6.81-6,6.81-6,0,0,2.74-1.66,6.68-.98,1.23.21,2.74.71,3.01,2.03-.18-.94-.37-1.82-.56-2.64-1.33-5.64-2.52-9.27-4.58-11.64-20.65-23.73-38.88,5.02-40.51,8.85-4.85,11.38-7.83,28.26-15.49,46.98-7.66,18.72-11.91,23.83-26.55,29.62-14.44,5.71-29.62-1.19-29.62-1.19,0,0-7.52-1.79-14.81-12.09-3.74-5.29-5.75-11.59-5.92-18.1h-.02s-2.79,16.45,1.03,26.88c3.77,10.28,7.91,17.23,16.28,24.64,8.64,7.65,23.56,10.36,24.03,10.45,3-.23,6.12-.67,9.37-1.31,20.09-3.95,24.95-8.41,33.64-17.39,1.13-1.17,2.33-3.02,3.63-4.57,10.24-12.15,20.6-43.74,22.81-50.43.61-1.84,1.21-2.66,1.75-2.89l4.72-12.19Z"/>
                          <path fill="url(#grad4)" d="M212.15,52.74s1-7.54,3.12-13.84c2.13-6.3,4.51-12.26,6.72-13.79s5.57-3.19,8.34-1.87c2.77,1.32,4.75,3.3,4.75,3.3l.03.02c-2.45-8.19-5.16-15.44-7.71-18.23-14.28-15.64-28.09-5.79-33.87,2.21s-12.09,52.43-13.79,54.98c-.82,1.22-1.67,1.43-2.34,1.31h0s-4.08,19.35-6.76,25.65-4.72,8.38-4.72,8.38c0,0-2.6,3.4-5.91,2.68-3.06-.67-4.89-3.08-5.15-3.45,2.5,8.02,3.53,11.54,5.31,15.13,2.33,4.7,6.3,10.38,18.04,10.72,11.74.34,18.21-14.13,20.26-20.09s10.89-45.11,12.09-50.21c.46-1.97,1.05-2.72,1.59-2.9h0Z"/>
                          <path fill="url(#grad5)" d="M154.88,100.2s0-.07-.02-.11c.27.37,2.09,2.79,5.15,3.45,3.32.72,5.91-2.68,5.91-2.68,0,0,2.04-2.09,4.72-8.38s6.76-25.64,6.76-25.64h0c-.74-.12-1.25-.63-1.25-.63,0,0-6.81-28.43-9.19-41.02-.05-.28-.11-.55-.16-.82,0,.04.01.08.02.12-.26-1.33-1.78-1.82-3.01-2.03-3.94-.68-6.68.98-6.68.98,0,0-3.62,1.62-6.81,6-3.19,4.38-4.3,8.03-4.3,8.03l-4.72,12.19s0,0,0,0c1.43-.62,2.51,2.89,2.51,2.89,0,0,5.96,25.91,8,36.13.72,3.6,1.86,7.67,3.06,11.53Z"/>
                        </g>
                      </svg>
                      <h1 className="text-xl font-black tracking-tighter text-white drop-shadow-md">
                        CINE<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">MATCH</span>
                      </h1>
                    </div>

                    {/* POSTER CENTRAL */}
                    <div className="relative z-10 w-64 rounded-xl overflow-hidden shadow-2xl border border-white/20 my-4">
                      <img 
                          src={recommendation.poster_path ? `${IMAGE_URL}${recommendation.poster_path}?not-from-cache-please` : 'https://via.placeholder.com/300x450'} 
                          className="w-full h-auto object-cover"
                          crossOrigin="anonymous" 
                      />
                    </div>

                    {/* INFO RODAPÉ (INVERTIDO: GÊNERO -> TÍTULO -> ELENCO) */}
                    <div className="relative z-10 text-center w-full mb-4">
                      
                      {/* Gênero + Nota + Ano */}
                      <div className="flex justify-center items-center gap-3 mb-2">
                          <span className="text-xs font-bold text-gray-300 tracking-wider uppercase">
                            {getGenreNames(recommendation).split(',')[0]}
                          </span>
                          <span className="px-2 py-0.5 bg-yellow-500 text-black rounded text-xs font-bold flex items-center gap-1">
                              <Star size={10} fill="black" /> {recommendation.vote_average?.toFixed(1) || '0.0'}
                          </span>
                          <span className="text-xs font-bold text-gray-400">
                            {getYear(recommendation.release_date || recommendation.first_air_date)}
                          </span>
                      </div>

                      {/* Título */}
                      <h3 className="text-white font-black text-2xl leading-tight mb-4 line-clamp-2 px-2">
                          {recommendation.title || recommendation.name}
                      </h3>

                    </div>

                  </div>

                  {/* BOTÃO DE AÇÃO */}
                  <button 
                      onClick={handleShareCard} 
                      disabled={isSharing}
                      className="w-full py-4 bg-white text-black font-bold rounded-2xl hover:bg-gray-200 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      {isSharing ? <Loader2 className="animate-spin" /> : <Share2 size={20} />}
                      <span>{isSharing ? 'Gerando...' : 'Compartilhar Card'}</span>
                  </button>

                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;