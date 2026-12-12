import { ChevronDown, Mic } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCompleteGame } from "../hooks/useCompleteGame";
import { useResetOnOpen } from "../hooks/useResetOnOpen";
import { toast } from "sonner";
import { useVoiceScoring } from "../hooks/useVoiceScoring";
import type { GameContext } from "../services/memeSelector";
import { calculateScore, REQUIRED_POINTS } from "../services/scoreCalculator";
import type { Badge, Game, GamePlayer } from "../types/api";
import { Chelem, GameStatus, Poignee, Side } from "../types/enums";
import type { Chelem as ChelemType, Poignee as PoigneeType, Side as SideType } from "../types/enums";
import { ContractBadge, Modal, PlayerAvatar, ScoreDisplay, Stepper } from "./ui";

interface CompleteGameModalProps {
  game: Game;
  onBadgesUnlocked?: (newBadges: Record<string, Badge[]>) => void;
  onClose: () => void;
  onGameCompleted?: (ctx: GameContext) => void;
  onGameSaved?: (gameId: number) => void;
  open: boolean;
  players: GamePlayer[];
  sessionId: number;
}

const poigneeOptions: { label: string; value: PoigneeType }[] = [
  { label: "Aucune", value: Poignee.None },
  { label: "Simple", value: Poignee.Simple },
  { label: "Double", value: Poignee.Double },
  { label: "Triple", value: Poignee.Triple },
];

const petitAuBoutOptions: { label: string; value: SideType }[] = [
  { label: "Aucun", value: Side.None },
  { label: "Attaque", value: Side.Attack },
  { label: "Défense", value: Side.Defense },
];

const chelemOptions: { label: string; value: ChelemType }[] = [
  { label: "Aucun", value: Chelem.None },
  { label: "Annoncé gagné", value: Chelem.AnnouncedWon },
  { label: "Annoncé perdu", value: Chelem.AnnouncedLost },
  { label: "Non annoncé gagné", value: Chelem.NotAnnouncedWon },
];

export default function CompleteGameModal({ game, onBadgesUnlocked, onClose, onGameCompleted, onGameSaved, open, players, sessionId }: CompleteGameModalProps) {
  const completeGame = useCompleteGame(game.id, sessionId);
  const isEditMode = game.status === GameStatus.Completed;

  const playerNames = useMemo(() => players.map((p) => p.name), [players]);
  const voice = useVoiceScoring(playerNames);

  const [voiceHighlight, setVoiceHighlight] = useState<Set<string>>(new Set());

  const [bonusesOpen, setBonusesOpen] = useState(false);
  const [chelem, setChelem] = useState<ChelemType>(Chelem.None);
  const [oudlers, setOudlers] = useState(0);
  const [partnerId, setPartnerId] = useState<number | null>(null);
  const [petitAuBout, setPetitAuBout] = useState<SideType>(Side.None);
  const [poignee, setPoignee] = useState<PoigneeType>(Poignee.None);
  const [poigneeOwner, setPoigneeOwner] = useState<SideType>(Side.None);
  const [points, setPoints] = useState("");
  const [pointsSide, setPointsSide] = useState<"attack" | "defense">("attack");
  const [selfCall, setSelfCall] = useState(false);

  const voiceApplied = useRef(false);

  useResetOnOpen(open, () => {
    completeGame.reset();
    voice.reset();
    voiceApplied.current = false;
    if (isEditMode) {
      setBonusesOpen(game.chelem !== Chelem.None || game.petitAuBout !== Side.None || game.poignee !== Poignee.None);
      setChelem(game.chelem);
      setOudlers(game.oudlers ?? 0);
      setPartnerId(game.partner?.id ?? null);
      setPetitAuBout(game.petitAuBout);
      setPoignee(game.poignee);
      setPoigneeOwner(game.poigneeOwner);
      setPoints(game.points !== null ? String(game.points) : "");
      setPointsSide("attack");
      setSelfCall(game.partner === null);
    } else {
      setBonusesOpen(false);
      setChelem(Chelem.None);
      setOudlers(0);
      setPartnerId(null);
      setPetitAuBout(Side.None);
      setPoignee(Poignee.None);
      setPoigneeOwner(Side.None);
      setPoints("");
      setPointsSide("attack");
      setSelfCall(false);
    }
  });

  // Reset voice application flag when a new listening session starts
  useEffect(() => {
    if (voice.status === "listening") {
      voiceApplied.current = false;
    }
  }, [voice.status]);

  // Apply voice scoring results to form (must run after useResetOnOpen)
  useEffect(() => {
    const result = voice.parsedResult;
    if (voice.status !== "result" || !result || voiceApplied.current) return;
    if (Object.keys(result).length === 0) return;
    voiceApplied.current = true;
    const filled = new Set<string>();

    if (result.points !== undefined) {
      setPoints(String(result.points));
      filled.add("points");
    }

    if (result.playerName === "__self__") {
      setSelfCall(true);
      setPartnerId(null);
      filled.add("partner");
    } else if (result.playerName) {
      const matched = players.find(
        (p) => p.name === result.playerName && p.id !== game.taker.id,
      );
      if (matched) {
        setSelfCall(false);
        setPartnerId(matched.id);
        filled.add("partner");
      }
    }

    if (result.oudlers !== undefined) {
      setOudlers(result.oudlers);
      filled.add("oudlers");
    }

    if (result.petitAuBout) {
      setPetitAuBout(Side.Attack);
      setBonusesOpen(true);
    }
    if (result.poignee) {
      setPoignee(result.poignee);
      setPoigneeOwner(Side.Attack);
      setBonusesOpen(true);
    }
    if (result.chelem) {
      setChelem(result.chelem);
      setBonusesOpen(true);
    }
    if (result.pointsSide) {
      setPointsSide(result.pointsSide);
    }

    setVoiceHighlight(filled);
    const timer = setTimeout(() => setVoiceHighlight(new Set()), 3000);
    return () => clearTimeout(timer);
  }, [game.taker.id, players, voice.parsedResult, voice.status]);

  const pointsNum = points === "" ? null : Number(points.replace(",", "."));
  const pointsValid = pointsNum !== null && !isNaN(pointsNum) && pointsNum >= 0 && pointsNum <= 91 && (pointsNum % 1 === 0 || pointsNum % 1 === 0.5);
  const attackPoints = pointsValid && pointsNum !== null ? (pointsSide === "defense" ? 91 - pointsNum : pointsNum) : null;
  const hasPartner = selfCall || partnerId !== null;
  const canSubmit = pointsValid && hasPartner && !completeGame.isPending;

  const scoreResult = useMemo(() => {
    if (!pointsValid || attackPoints === null) return null;
    return calculateScore({
      chelem,
      contract: game.contract,
      oudlers,
      partnerId: selfCall ? null : partnerId,
      petitAuBout,
      poignee,
      points: attackPoints,
    });
  }, [attackPoints, chelem, game.contract, oudlers, partnerId, petitAuBout, poignee, pointsValid, selfCall]);

  const otherPlayers = players.filter((p) => p.id !== game.taker.id);
  const selectedPartner = partnerId !== null ? players.find((p) => p.id === partnerId) ?? null : null;

  function handleSelfCall() {
    setSelfCall(true);
    setPartnerId(null);
  }

  function handleSelectPartner(id: number) {
    setSelfCall(false);
    setPartnerId(id);
  }

  function handleSubmit() {
    if (!canSubmit) return;
    completeGame.mutate(
      {
        chelem,
        oudlers,
        partnerId: selfCall ? null : partnerId,
        petitAuBout,
        poignee,
        poigneeOwner: poignee !== Poignee.None ? poigneeOwner : Side.None,
        points: attackPoints!,
        status: GameStatus.Completed,
      },
      {
        onSuccess: (data) => {
          toast(isEditMode ? "Donne modifiée" : "Donne enregistrée");
          if (!isEditMode && scoreResult) {
            onGameCompleted?.({
              attackWins: scoreResult.attackWins,
              chelem,
              consecutiveLosses: 0,
              contract: game.contract,
              isSelfCall: selfCall,
              oudlers,
              petitAuBout,
              points: attackPoints!,
              previousScore: null,
              takerScore: scoreResult.takerScore,
            });
            onGameSaved?.(game.id);
          }
          if (data.newBadges && Object.keys(data.newBadges).length > 0) {
            onBadgesUnlocked?.(data.newBadges);
          }
          onClose();
        },
      },
    );
  }

  const title = isEditMode ? "Modifier la donne" : "Compléter la donne";

  return (
    <Modal onClose={onClose} open={open} title={title}>
      <div className="flex max-h-[70vh] flex-col gap-4">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        {/* Bandeau info preneur + appelé */}
        <div className="flex items-center gap-3 rounded-xl bg-surface-secondary p-3">
          <PlayerAvatar color={game.taker.color} name={game.taker.name} playerId={game.taker.id} size="md" />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-text-primary">{game.taker.name}</span>
            <ContractBadge contract={game.contract} />
          </div>
          {!selfCall && selectedPartner && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-right text-sm text-text-primary">
                <span className="text-text-muted">avec </span>
                <span className="font-medium">{selectedPartner.name}</span>
              </span>
              <PlayerAvatar color={selectedPartner.color} name={selectedPartner.name} playerId={selectedPartner.id} size="sm" />
            </div>
          )}
        </div>

        {/* Saisie vocale */}
        {voice.isSupported && (
          <div aria-live="polite" className="flex flex-col items-center gap-1">
            {voice.status === "listening" ? (
              <button
                aria-label="Arrêter la dictée"
                className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-colors"
                onClick={voice.stop}
                type="button"
              >
                <Mic className="size-4 animate-pulse" />
                Écoute...
              </button>
            ) : (
              <button
                aria-label="Dicter le résultat"
                className="flex items-center gap-2 rounded-xl bg-surface-secondary px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-tertiary"
                onClick={voice.start}
                type="button"
              >
                <Mic className="size-4" />
                Dicter le résultat
              </button>
            )}
            {voice.error && (
              <p className="text-xs text-score-negative">{voice.error}</p>
            )}
          </div>
        )}

        {/* Partenaire */}
        <div>
          <h3 className="mb-2 text-sm font-medium text-text-secondary">Partenaire</h3>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              className={`rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                selfCall ? "ring-2 ring-accent-500 bg-accent-500/10 text-accent-500 dark:text-accent-300 dark:ring-accent-300 halloween:text-accent-300 halloween:ring-accent-300" : "bg-surface-secondary text-text-secondary"
              }`}
              onClick={handleSelfCall}
              type="button"
            >
              Seul
            </button>
            {otherPlayers.map((player) => (
              <button
                className={`rounded-full p-0.5 transition-all ${
                  partnerId === player.id && !selfCall ? "ring-2 ring-accent-500 dark:ring-accent-300 halloween:ring-accent-300" : ""
                } ${selfCall ? "opacity-40" : ""}`}
                key={player.id}
                onClick={() => handleSelectPartner(player.id)}
                type="button"
              >
                <PlayerAvatar color={player.color} name={player.name} playerId={player.id} size="md" />
              </button>
            ))}
          </div>
        </div>

        {/* Oudlers */}
        <div className="flex items-center justify-between">
          <Stepper label="Oudlers" max={3} min={0} onChange={setOudlers} value={oudlers} />
          <span className="text-sm text-text-muted">
            Requis : {REQUIRED_POINTS[oudlers]} pts
          </span>
        </div>

        {/* Points */}
        <div className="flex gap-2">
          <div className="flex flex-col gap-1">
            <ToggleButton label="Att." onClick={() => setPointsSide("attack")} selected={pointsSide === "attack"} />
            <ToggleButton label="Déf." onClick={() => setPointsSide("defense")} selected={pointsSide === "defense"} />
          </div>
          <input
            className={`min-w-0 flex-1 rounded-xl border border-surface-border bg-surface-primary px-4 py-3 text-center text-lg font-semibold tabular-nums text-text-primary placeholder:text-text-muted focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500 ${voiceHighlight.has("points") ? "ring-2 ring-green-500" : ""}`}
            inputMode="decimal"
            onChange={(e) => setPoints(e.target.value)}
            placeholder="Points"
            type="text"
            value={points}
          />
        </div>

        {/* Bonus (repliable) */}
        <div>
          <button
            className="flex w-full items-center justify-between rounded-xl bg-surface-secondary px-4 py-3 text-sm font-medium text-text-secondary"
            onClick={() => setBonusesOpen(!bonusesOpen)}
            type="button"
          >
            <span>Bonus (optionnel)</span>
            <ChevronDown className={`size-4 transition-transform ${bonusesOpen ? "rotate-180" : ""}`} />
          </button>

          {bonusesOpen && (
            <div className="mt-3 flex flex-col gap-4">
              {/* Poignée */}
              <div>
                <h4 className="mb-2 text-sm font-medium text-text-secondary">Poignée</h4>
                <div className="flex flex-wrap gap-2">
                  {poigneeOptions.map((opt) => (
                    <ToggleButton
                      key={opt.value}
                      label={opt.label}
                      onClick={() => {
                        setPoignee(opt.value);
                        if (opt.value === Poignee.None) setPoigneeOwner(Side.None);
                      }}
                      selected={poignee === opt.value}
                    />
                  ))}
                </div>
              </div>

              {/* Propriétaire poignée */}
              {poignee !== Poignee.None && (
                <div>
                  <h4 className="mb-2 text-sm font-medium text-text-secondary">Poignée montrée par</h4>
                  <div className="flex gap-2">
                    <ToggleButton
                      label="Attaque"
                      onClick={() => setPoigneeOwner(Side.Attack)}
                      selected={poigneeOwner === Side.Attack}
                    />
                    <ToggleButton
                      label="Défense"
                      onClick={() => setPoigneeOwner(Side.Defense)}
                      selected={poigneeOwner === Side.Defense}
                    />
                  </div>
                </div>
              )}

              {/* Petit au bout */}
              <div>
                <h4 className="mb-2 text-sm font-medium text-text-secondary">Petit au bout</h4>
                <div className="flex flex-wrap gap-2">
                  {petitAuBoutOptions.map((opt) => (
                    <ToggleButton
                      key={opt.value}
                      label={opt.label}
                      onClick={() => setPetitAuBout(opt.value)}
                      selected={petitAuBout === opt.value}
                    />
                  ))}
                </div>
              </div>

              {/* Chelem */}
              <div>
                <h4 className="mb-2 text-sm font-medium text-text-secondary">Chelem</h4>
                <div className="flex flex-wrap gap-2">
                  {chelemOptions.map((opt) => (
                    <ToggleButton
                      key={opt.value}
                      label={opt.label}
                      onClick={() => setChelem(opt.value)}
                      selected={chelem === opt.value}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Aperçu des scores */}
        {scoreResult && (
          <div className="rounded-xl bg-surface-secondary p-3">
            <p className={`mb-2 text-center text-sm font-semibold ${scoreResult.attackWins ? "text-score-positive" : "text-score-negative"}`}>
              {scoreResult.attackWins ? "Contrat rempli \u2713" : "Contrat chuté \u2717"}
            </p>
            <div className="flex flex-col gap-1 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Preneur</span>
                <ScoreDisplay value={scoreResult.takerScore} />
              </div>
              {!selfCall && partnerId !== null && (
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Partenaire</span>
                  <ScoreDisplay value={scoreResult.partnerScore} />
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">
                  Défense ({selfCall ? "\u00d74" : "\u00d73"})
                </span>
                <ScoreDisplay value={scoreResult.defenderScore} />
              </div>
            </div>
          </div>
        )}

        </div>

        {/* Erreur */}
        {completeGame.isError && (
          <p className="text-center text-sm text-score-negative">
            {completeGame.error?.message ?? "Erreur inconnue"}
          </p>
        )}

        {/* Valider */}
        <button
          className="w-full shrink-0 rounded-xl bg-accent-500 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-40"
          disabled={!canSubmit}
          onClick={handleSubmit}
          type="button"
        >
          Valider
        </button>
      </div>
    </Modal>
  );
}

function ToggleButton({ label, onClick, selected }: { label: string; onClick: () => void; selected: boolean }) {
  return (
    <button
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
        selected
          ? "bg-accent-500 text-white"
          : "bg-surface-tertiary text-text-secondary"
      }`}
      onClick={onClick}
      type="button"
    >
      {label}
    </button>
  );
}
