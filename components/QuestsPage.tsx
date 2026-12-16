"use client";
import {
  PixelBadge,
  PixelButton,
  PixelCard,
  useToast,
} from "@pxlkit/ui-kit";
import React, { SubmitEvent, useEffect, useMemo, useState } from "react";
import AddGameModal from "./AddGameModal";
import QuestDrawer from "./QuestDrawer";
import { GameDetails, QuestData, SavedGame } from "@/utils/types/quest-page";
import GameCardPopover from "./GameCardPopover";
import FilterGamesTabs from "./FilterGamesTabs";
import Image from "next/image";
import CompletionCheck from "./CompletionCheck";


type QuestPageProps = {
  gameData: SavedGame[];
  questData: QuestData[];
};


export default function QuestsPage({ gameData, questData }: QuestPageProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [searchResults, setSearchResults] = useState<GameDetails[]>([]); // For IGDB search results
  const [savedQuests, setSavedQuests] = useState<QuestData[]>(questData);
  const [savedGames, setSavedGames] = useState<SavedGame[]>(gameData); // Saved games
  const [selectedSearchGame, setSelectedSearchGame] =
    useState<GameDetails | null>(null);
  const [selectedLibraryGame, setSelectedLibraryGame] =
    useState<SavedGame | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTabStatus, setSelectedTabStatus] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [openCompletionCheck, setOpenCompletionCheck] = useState(false);
  const [completionGame, setCompletionGame] = useState<SavedGame | null>(null);

  // Derive cards that should be displayed
  const visibleGames = useMemo(() => {
    const filteredGames =
      selectedTabStatus === "all"
        ? savedGames
        : savedGames.filter((game) => game.status === selectedTabStatus);

    /**
     * The spread prevents .sort() from mutating the react state 
     * array directly
     */
    return [...filteredGames].sort((a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
    );
  }, [savedGames, selectedTabStatus])

  const fetchIGDBData = async (normalizedQuery: string) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/igdb", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: normalizedQuery }),
      });

      if (!res.ok) {
        throw new Error("Failed to fetch game data");
      }

      const data: GameDetails[] = await res.json();

      setSearchResults(data);
      setIsLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch game data");
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSearchGame) {
      return;
    }

    const normalizedQuery = searchQuery.trim();

    if (!normalizedQuery) {
      setSearchResults([]);
      return;
    }
    const timeout = setTimeout(() => {
      void fetchIGDBData(normalizedQuery);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  /**
   * GAME SUBMISSION
   * @param e 
   * @returns 
   */
  const handleGameSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (!selectedSearchGame) {
        toast.error("Please select a game first");
        return;
      }

      const formData = new FormData(e.currentTarget);
      const selectedStatus = String(formData.get("status") ?? "backlog");

      const res = await fetch("/api/games", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          game: selectedSearchGame,
          status: selectedStatus,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body?.error ?? "Failed to add game data");
        throw new Error("Failed to add game data");
      }

      const newGame: SavedGame = await res.json();

      // 1. Add immediately to state so it appears right away (even if CompletionCheck is dismissed)
      setSavedGames((currentGames) => {
        if (currentGames.some((game) => game.id === newGame.id)) {
          return currentGames.map((game) =>
            game.id === newGame.id ? newGame : game
          );
        }
        return [newGame, ...currentGames];
      });

      // 2. Reset modal & search state
      setOpen(false);
      setSearchQuery("");
      setSelectedSearchGame(null);
      setSearchResults([]);

      if (selectedStatus === "completed") {
        // Optional: switch to "all" or "completed" tab so the user sees it immediately
        setSelectedTabStatus("all");
        setCompletionGame(newGame);
        setOpenCompletionCheck(true);
        return;
      }

      toast.success(
        "Game Added",
        `${selectedSearchGame.name} has been added to your board`
      );
    } catch (error) {
      console.error(error);
    }

  };

  /**
   * CHANGE GAME STATUS
   * @param gameId 
   * @param newStatus 
   */
  const handleGameStatusChange = (gameId: string, newStatus: string) => {
    setSavedGames((currentGames) =>
      currentGames.map((currentGame) =>
        currentGame.id === gameId
          ? { ...currentGame, status: newStatus }
          : currentGame
      )
    );

    setSelectedLibraryGame((currentGame) =>
      currentGame?.id === gameId
        ? { ...currentGame, status: newStatus }
        : currentGame
    );
  };

  /**
   * DELETE GAME
   * @param gameId 
   */
  const handleDeleteGame = async (gameId: string) => {
    try {
      const res = await fetch("/api/games", {
        method: "DELETE",
        body: JSON.stringify({ gameId: gameId })
      });

      if (!res.ok) {
        throw new Error("Failed to delete game");
      }

      // Immediately remove from UI
      setSavedGames((currentGames) =>
        currentGames.filter((game) => game.id !== gameId)
      );

      // If the deleted game was the one open in the drawer, close it
      if (selectedLibraryGame?.id === null) {
        setSelectedLibraryGame(null);
        setOpenDrawer(false);
      }

      toast.info("Game has been removed from your board")
    } catch (error) {
      console.error("Failed to delete game: ", error);
      toast.error("Failed to delete game")
    }
  }

  /**
   * GAME COMPLETION CALLBACK
   * Called by CompletionCheck after a game is successfully completed via /api/complete-game
   */
  const onGameCompletion = (gameId: string, newStatus: string) => {
    if (completionGame?.id === gameId) {
      setSavedGames((currentGames) => {
        if (currentGames.some((game) => game.id === gameId)) {
          return currentGames.map((game) =>
            game.id === gameId ? { ...game, status: newStatus } : game
          );
        }

        return [{ ...completionGame, status: newStatus }, ...currentGames];
      });
      setSelectedTabStatus("all");
    }

    setOpenCompletionCheck(false);
    setCompletionGame(null);
    setSelectedLibraryGame((currentGame) =>
      currentGame?.id === gameId
        ? { ...currentGame, status: newStatus }
        : currentGame
    );
  };

  /**
   * GAME TONE STYLE
   * @param gameStatus 
   * @returns 
   */
  const getGameStatusTone = (gameStatus: string) => {
    if (gameStatus === "backlog") return "cyan";
    if (gameStatus === "playing") return "gold";
    if (gameStatus === "completed") return "green";
    if (gameStatus === "dropped") return "red";

    return undefined;
  };

  return (
    <>
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 justify-between items-center">
          <h1 className="font-pixel text-lg">Quests</h1>
          <PixelButton
            tone="red"
            onClick={() => setOpen(true)}
            className="cursor-pointer"
          >
            <span className="hidden md:block">+ Add Game</span>
            <span className="md:hidden font-pixel text-lg">+</span>
          </PixelButton>
        </header>

        <AddGameModal
          open={open}
          setOpen={setOpen}
          searchQuery={searchQuery}
          selectedGame={selectedSearchGame}
          setSearchQuery={setSearchQuery}
          setSelectedGame={setSelectedSearchGame}
          game={searchResults}
          setGame={setSearchResults}
          handleGameSubmit={handleGameSubmit}
          loading={isLoading}
        />

        <FilterGamesTabs
          value={selectedTabStatus}
          onChange={setSelectedTabStatus}
        />

        <div
          className="-mt-4 min-h-0 overflow-y-auto scrollbar-none grid xl:grid-cols-6 lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-3 "
        >
          {visibleGames.map((game) => {
            const gameQuests = savedQuests.filter(
              (quest) => quest.game_id === game.id && quest.status !== "completed"
            );
            return (
              <button
                key={game.id}
                type="button"
                className="cursor-pointer text-start"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedLibraryGame(game);
                  setOpenDrawer(true);
                }}
              >
                <PixelCard className="hover:border-retro-primary/30">
                  <div title={game.title} className="flex md:flex-col flex-row gap-3 text-retro-text hover:text-retro-primary ">
                    <Image
                      src={game.cover}
                      alt={game.title}
                      className="md:h-full md:w-full h-20 w-20 rounded-md object-cover"
                      loading="eager"
                      width={500}
                      height={500}
                    />

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className="block min-w-0 w-full wrap-break-word font-mono font-bold leading-tight line-clamp-1 truncate"
                        >
                          {game.title}
                        </span>
                        <GameCardPopover gameId={game.id} onDelete={handleDeleteGame} />
                      </div>

                      <div className="flex min-w-0 items-center justify-between gap-2">
                        <span className="min-w-0 text-sm text-retro-muted">
                          {gameQuests.length} {gameQuests.length > 1 ? "Quests" : "Quest"}
                        </span>

                        <PixelBadge
                          size="sm"
                          tone={getGameStatusTone(game.status)}
                        >
                          {game.status.toUpperCase()}
                        </PixelBadge>
                      </div>
                    </div>
                  </div>
                </PixelCard>
              </button>
            )
          })}
        </div>

        <QuestDrawer
          open={openDrawer}
          setOpen={setOpenDrawer}
          game={selectedLibraryGame}
          onGameStatusChange={handleGameStatusChange}
          onQuestsChange={setSavedQuests}
          quests={
            selectedLibraryGame
              ? savedQuests.filter(
                (quest) => quest.game_id === selectedLibraryGame.id
              )
              : []
          }
        />

      </div>

      <CompletionCheck
        open={openCompletionCheck}
        setOpen={setOpenCompletionCheck}
        onGameCompletion={onGameCompletion}
        gameId={completionGame?.id ?? null}
        gameStatus="completed"
        gameTitle={completionGame?.title ?? null}
        gameExp={completionGame ? 250 : null}
        mode="game"
      />
    </>
  );
}
