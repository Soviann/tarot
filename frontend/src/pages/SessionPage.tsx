import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowLeftRight, ArrowUpDown, BarChart3, Lock, Plus, QrCode, Square, Users, Volume2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import NotFound from "./NotFound";
import AddStarModal from "../components/AddStarModal";
import BadgeUnlockedModal from "../components/BadgeUnlockedModal";
import ChangeDealerModal from "../components/ChangeDealerModal";
import ChangeGroupModal from "../components/ChangeGroupModal";
import CompleteGameModal from "../components/CompleteGameModal";
import DeleteGameModal from "../components/DeleteGameModal";
import GameList from "../components/GameList";
import InProgressBanner from "../components/InProgressBanner";
import MemeOverlay from "../components/MemeOverlay";
import NewGameModal from "../components/NewGameModal";
import ReorderPlayersModal from "../components/ReorderPlayersModal";
import Scoreboard from "../components/Scoreboard";
import ScoreEvolutionChart from "../components/ScoreEvolutionChart";
import ShareQrCodeModal from "../components/ShareQrCodeModal";
import SwapPlayersModal from "../components/SwapPlayersModal";
import { FAB, Modal, OverflowMenu, Spinner, UndoFAB } from "../components/ui";
import type { OverflowMenuItem } from "../components/ui/OverflowMenu";
import { useAddStar } from "../hooks/useAddStar";
import { useAllSessionGames } from "../hooks/useAllSessionGames";
import { useCloseSession } from "../hooks/useCloseSession";
import { useCreateGame } from "../hooks/useCreateGame";
import { usePlayerGroups } from "../hooks/usePlayerGroups";
import { useReorderPlayers } from "../hooks/useReorderPlayers";
import { useSession } from "../hooks/useSession";
import { useSessionGames } from "../hooks/useSessionGames";
import { useShake } from "../hooks/useShake";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import { toast } from "sonner";
import { useUpdateDealer } from "../hooks/useUpdateDealer";
import { useUpdateSessionGroup } from "../hooks/useUpdateSessionGroup";
import { useGameEventListener } from "../hooks/useGameEventListener";
import { useSessionFreshness } from "../hooks/useSessionFreshness";
import { apiFetch } from "../services/api";
import { gameEvents } from "../services/gameEvents";
import type { GameContext, MemeConfig } from "../services/memeSelector";
import { selectMeme } from "../services/memeSelector";
import { formatScoresForSpeech } from "../services/scoreSpeechFormatter";
import type { Badge } from "../types/api";
import { GameStatus } from "../types/enums";
import { sortPlayersByOrder } from "../utils/playerOrder";

export default function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const sessionId = Number(id);
  const { isPending, session } = useSession(sessionId);
  useSessionFreshness(sessionId, !!session?.isActive);
  const {
    data: gamesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSessionGames(sessionId);
  const { data: allGames } = useAllSessionGames(sessionId);
  const addStar = useAddStar(sessionId);
  const closeSession = useCloseSession(sessionId);
  const createGame = useCreateGame(sessionId);
  const { groups } = usePlayerGroups();
  const reorderPlayers = useReorderPlayers(sessionId);
  const updateDealer = useUpdateDealer(sessionId);
  const updateGroup = useUpdateSessionGroup(sessionId);

  const inProgressGame = session?.inProgressGame ?? null;

  const completedGames = useMemo(
    () => gamesData?.pages.flatMap((p) => p.member) ?? [],
    [gamesData],
  );

  const lastCompletedGame = completedGames[0] ?? null;

  const lastGame = inProgressGame ?? lastCompletedGame;

  const orderedPlayers = useMemo(
    () => (session ? sortPlayersByOrder(session.players, session.playerOrder) : []),
    [session],
  );

  const queryClient = useQueryClient();
  const [activeMeme, setActiveMeme] = useState<MemeConfig | null>(null);
  const [badgeModalBadges, setBadgeModalBadges] = useState<Record<string, Badge[]> | null>(null);

  // Shake easter egg — inverts scores for 12s then shows a modal
  const [scoresInverted, setScoresInverted] = useState(false);
  const [shakeModalOpen, setShakeModalOpen] = useState(false);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleShake = useCallback(() => {
    setScoresInverted(true);
    shakeTimerRef.current = setTimeout(() => {
      setScoresInverted(false);
      setShakeModalOpen(true);
      shakeTimerRef.current = null;
    }, 12000);
  }, []);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  useShake(handleShake, { enabled: !scoresInverted && !shakeModalOpen });

  const [changeDealerModalOpen, setChangeDealerModalOpen] = useState(false);
  const [changeGroupModalOpen, setChangeGroupModalOpen] = useState(false);
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [newGameModalOpen, setNewGameModalOpen] = useState(false);
  const [reorderModalOpen, setReorderModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [starModalOpen, setStarModalOpen] = useState(false);
  const [starPlayerId, setStarPlayerId] = useState<number | null>(null);
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const { isSpeaking, isSupported: speechSupported, speak, stop } = useSpeechSynthesis();
  const [undoGameId, setUndoGameId] = useState<number | null>(null);

  const completedGameCount = useMemo(
    () =>
      allGames
        ? allGames.filter((g) => g.status === GameStatus.Completed).length
        : completedGames.length,
    [allGames, completedGames.length],
  );

  const handleReadScores = useCallback(() => {
    if (isSpeaking) {
      stop();
      return;
    }
    if (!session) return;
    const entries = session.cumulativeScores.map((s) => ({
      playerName: s.playerName,
      score: scoresInverted ? -s.score : s.score,
    }));
    const text = formatScoresForSpeech(entries, { gameCount: completedGameCount });
    speak(text);
  }, [completedGameCount, isSpeaking, scoresInverted, session, speak, stop]);

  const overflowItems: OverflowMenuItem[] = useMemo(() => {
    const items: OverflowMenuItem[] = [
      { href: `/sessions/${sessionId}/summary`, icon: <BarChart3 size={18} />, label: "Récap de session" },
      { icon: <QrCode size={18} />, label: "Partager (QR)", onClick: () => setShareModalOpen(true) },
      { disabled: !!inProgressGame, icon: <ArrowLeftRight size={18} />, label: "Modifier les joueurs", onClick: () => setSwapModalOpen(true) },
    ];
    if (session?.isActive) {
      items.push({ disabled: !!inProgressGame, icon: <ArrowUpDown size={18} />, label: "Changer l'ordre", onClick: () => setReorderModalOpen(true) });
    }
    if (groups.length > 0) {
      items.push({ icon: <Users size={18} />, label: "Changer le groupe", onClick: () => setChangeGroupModalOpen(true) });
    }
    if (session?.isActive) {
      items.push({
        icon: <Lock size={18} />,
        label: "Terminer la session",
        onClick: () => setCloseConfirmOpen(true),
      });
    }
    return items;
  }, [groups.length, inProgressGame, session?.isActive, sessionId]);

  // Meme listener via event bus
  const handleMemeEvent = useCallback((e: { context: GameContext }) => {
    const meme = selectMeme(e.context);
    if (meme) {
      setActiveMeme(meme);
    }
  }, []);
  useGameEventListener("game:completed", handleMemeEvent);

  const handleGameCompleted = useCallback((ctx: GameContext) => {
    // Enrich context with session history for contextual memes
    if (!ctx.attackWins && inProgressGame && allGames) {
      const takerId = inProgressGame.taker.id;
      // Count consecutive losses (current game = 1)
      let streak = 1;
      for (const game of allGames) {
        const entry = game.scoreEntries.find((e) => e.player.id === takerId);
        if (entry && entry.score < 0) {
          streak++;
        } else {
          break;
        }
      }
      ctx = { ...ctx, consecutiveLosses: streak };
      // Previous game score for the taker
      if (allGames.length > 0) {
        const prevEntry = allGames[0].scoreEntries.find((e) => e.player.id === takerId);
        if (prevEntry) {
          ctx = { ...ctx, previousScore: prevEntry.score };
        }
      }
    }
    gameEvents.emit("game:completed", {
      context: ctx,
      cumulativeScores: session?.cumulativeScores ?? [],
      previousCumulativeScores: session?.cumulativeScores ?? [],
    });
  }, [allGames, inProgressGame, session?.cumulativeScores]);

  const handleGameSaved = useCallback((gameId: number) => {
    setUndoGameId(gameId);
  }, []);

  const handleUndo = useCallback(async () => {
    if (undoGameId === null) return;
    const gameId = undoGameId;
    setUndoGameId(null);
    try {
      await apiFetch<void>(`/games/${gameId}`, { method: "DELETE" });
      queryClient.invalidateQueries({ queryKey: ["session", sessionId] });
    } catch {
      toast.error("Erreur lors de l'annulation de la donne");
    }
  }, [queryClient, sessionId, undoGameId]);

  if (isPending) {
    return (
      <div className="p-4"><Spinner /></div>
    );
  }

  if (!session) {
    return <NotFound />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 pb-24 lg:p-8 lg:pb-28">
      <div className="flex items-center gap-2">
        <button
          aria-label="Retour"
          className="rounded-lg p-1 text-text-secondary lg:p-2"
          onClick={() => navigate("/")}
          type="button"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-text-primary">
          Session #{session.id}
        </h1>
        <div className="ml-auto flex items-center gap-1">
          {speechSupported && (
            <button
              aria-label={isSpeaking ? "Arrêter la lecture des scores" : "Lire les scores"}
              className="rounded-lg p-2 text-text-secondary hover:bg-surface-secondary disabled:opacity-40"
              disabled={completedGameCount === 0}
              onClick={handleReadScores}
              title={isSpeaking ? "Arrêter la lecture" : "Lire les scores"}
              type="button"
            >
              {isSpeaking ? <Square size={20} /> : <Volume2 size={20} />}
            </button>
          )}
          <OverflowMenu
            items={overflowItems}
            label="Actions de session"
          />
        </div>
      </div>

      {!session.isActive && (
        <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200 halloween:bg-amber-900/30 halloween:text-amber-200">
          <Lock size={16} />
          <span className="text-sm font-medium">Session terminée</span>
        </div>
      )}

      <Scoreboard
        addStarPending={addStar.isPending}
        cumulativeScores={session.cumulativeScores}
        currentDealerId={session.currentDealer?.id ?? null}
        isScoreInverted={scoresInverted}
        onAddStar={(playerId) => {
          setStarPlayerId(playerId);
          addStar.reset();
          setStarModalOpen(true);
        }}
        onDealerChange={() => setChangeDealerModalOpen(true)}
        players={orderedPlayers}
        starEvents={session.starEvents}
      />

      {inProgressGame && (
        <InProgressBanner
          game={inProgressGame}
          onCancel={() => setDeleteModalOpen(true)}
          onComplete={() => setCompleteModalOpen(true)}
        />
      )}

      {allGames && allGames.filter((g) => g.status === GameStatus.Completed).length >= 2 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-text-secondary">
            Évolution des scores
          </h2>
          <ScoreEvolutionChart
            games={allGames}
            players={orderedPlayers}
          />
        </section>
      )}

      <div>
        <h2 className="mb-2 text-sm font-semibold text-text-secondary">
          Historique des donnes
        </h2>
        <GameList
          games={completedGames}
          hasNextPage={hasNextPage ?? false}
          isFetchingNextPage={isFetchingNextPage}
          isSessionActive={session.isActive}
          onDeleteLast={() => setDeleteModalOpen(true)}
          onEditLast={() => setEditModalOpen(true)}
          onLoadMore={() => fetchNextPage()}
        />
      </div>

      {session.isActive && (
        <FAB
          aria-label="Nouvelle donne"
          disabled={!!inProgressGame || createGame.isPending}
          icon={<Plus size={24} />}
          onClick={() => setNewGameModalOpen(true)}
        />
      )}

      {undoGameId !== null && (
        <UndoFAB
          onDismiss={() => setUndoGameId(null)}
          onUndo={handleUndo}
        />
      )}

      <NewGameModal
        createGame={createGame}
        currentDealerName={session.currentDealer?.name ?? null}
        lastGameConfig={lastCompletedGame ? { contract: lastCompletedGame.contract, takerId: lastCompletedGame.taker.id } : undefined}
        onBadgesUnlocked={(badges) => setBadgeModalBadges(badges)}
        onClose={() => setNewGameModalOpen(false)}
        onGameCompleted={handleGameCompleted}
        onGameSaved={handleGameSaved}
        open={newGameModalOpen}
        players={orderedPlayers}
        sessionId={sessionId}
      />

      {inProgressGame && (
        <CompleteGameModal
          game={inProgressGame}
          onBadgesUnlocked={(badges) => setBadgeModalBadges(badges)}
          onClose={() => setCompleteModalOpen(false)}
          onGameCompleted={handleGameCompleted}
          onGameSaved={handleGameSaved}
          open={completeModalOpen}
          players={orderedPlayers}
          sessionId={sessionId}
        />
      )}

      {lastCompletedGame && (
        <CompleteGameModal
          game={lastCompletedGame}
          onClose={() => setEditModalOpen(false)}
          open={editModalOpen}
          players={orderedPlayers}
          sessionId={sessionId}
        />
      )}

      {lastGame && (
        <DeleteGameModal
          game={lastGame}
          onClose={() => setDeleteModalOpen(false)}
          open={deleteModalOpen}
          sessionId={sessionId}
        />
      )}

      <SwapPlayersModal
        currentPlayerIds={orderedPlayers.map((p) => p.id)}
        onClose={() => setSwapModalOpen(false)}
        onSwap={(newSession) => {
          setSwapModalOpen(false);
          if (newSession.id !== sessionId) {
            navigate(`/sessions/${newSession.id}`);
          }
        }}
        open={swapModalOpen}
      />

      <ReorderPlayersModal
        isPending={reorderPlayers.isPending}
        onClose={() => setReorderModalOpen(false)}
        onConfirm={(playerIds) => {
          reorderPlayers.mutate(playerIds, {
            onSuccess: () => {
              toast("Ordre des joueurs modifié");
              setReorderModalOpen(false);
            },
          });
        }}
        open={reorderModalOpen}
        players={orderedPlayers}
      />

      <AddStarModal
        errorMessage={addStar.error?.message}
        isError={addStar.isError}
        isPending={addStar.isPending}
        onClose={() => setStarModalOpen(false)}
        onConfirm={() => {
          if (starPlayerId !== null) {
            addStar.mutate(starPlayerId, {
              onSuccess: (data) => {
                toast("Étoile ajoutée");
                setStarModalOpen(false);
                if (data.newBadges && Object.keys(data.newBadges).length > 0) {
                  setBadgeModalBadges(data.newBadges);
                }
              },
            });
          }
        }}
        open={starModalOpen}
        playerName={session.players.find((p) => p.id === starPlayerId)?.name ?? ""}
      />

      {session.currentDealer && (
        <ChangeDealerModal
          currentDealerId={session.currentDealer.id}
          isPending={updateDealer.isPending}
          onClose={() => setChangeDealerModalOpen(false)}
          onConfirm={(playerId) => {
            updateDealer.mutate(playerId, {
              onSuccess: () => {
                toast("Donneur modifié");
                setChangeDealerModalOpen(false);
              },
            });
          }}
          open={changeDealerModalOpen}
          players={orderedPlayers}
        />
      )}

      <ChangeGroupModal
        currentGroupId={session.playerGroup?.id ?? null}
        groups={groups}
        isPending={updateGroup.isPending}
        onClose={() => setChangeGroupModalOpen(false)}
        onConfirm={(groupId) => {
          updateGroup.mutate(groupId, {
            onSuccess: () => {
              toast("Groupe modifié");
              setChangeGroupModalOpen(false);
            },
          });
        }}
        open={changeGroupModalOpen}
      />

      <Modal onClose={() => setCloseConfirmOpen(false)} open={closeConfirmOpen} title="Terminer la session">
        <p className="mb-4 text-sm text-text-secondary">
          Voulez-vous terminer cette session ? Cette action est définitive.
        </p>
        <div className="flex gap-3">
          <button
            className="flex-1 rounded-xl bg-surface-secondary py-3 text-sm font-semibold text-text-secondary transition-colors"
            onClick={() => setCloseConfirmOpen(false)}
            type="button"
          >
            Annuler
          </button>
          <button
            className="flex-1 rounded-xl bg-accent-500 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-40"
            disabled={closeSession.isPending}
            onClick={() => {
              closeSession.mutate(false, {
                onSuccess: () => {
                  toast("Session terminée");
                  setCloseConfirmOpen(false);
                  navigate(`/sessions/${sessionId}/summary`);
                },
              });
            }}
            type="button"
          >
            Terminer
          </button>
        </div>
      </Modal>

      <ShareQrCodeModal
        onClose={() => setShareModalOpen(false)}
        open={shareModalOpen}
        sessionId={sessionId}
      />

      {badgeModalBadges && (
        <BadgeUnlockedModal
          newBadges={badgeModalBadges}
          onClose={() => setBadgeModalBadges(null)}
          open={badgeModalBadges !== null}
          players={orderedPlayers}
        />
      )}

      <MemeOverlay meme={activeMeme} onDismiss={() => setActiveMeme(null)} />

      <Modal onClose={() => setShakeModalOpen(false)} open={shakeModalOpen} title="Eh non, bien essayé 😏">
        <div className="flex flex-col items-center gap-4">
          <img
            alt="Non non non"
            className="max-h-[40vh] rounded-xl"
            src="/easter-eggs/no-no-no.gif"
          />
        </div>
      </Modal>
    </div>
  );
}
