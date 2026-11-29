import React, { useMemo, useState } from 'react';
import { PlayerStatList, type PlayerStats } from '../molecules/PlayerStatList';
import { PlayerRatingForm } from '../molecules/PlayerRatingForm';
import type { PlayerAttributeValues } from '../../utils/playerAttributes';

export interface PlayerProfileRatingsProps {
  playerId: number;
  stats: PlayerStats;
  initialSurveyStats?: Partial<PlayerStats>;
  initialSurveyCount?: number;
}

export const PlayerProfileRatings: React.FC<PlayerProfileRatingsProps> = ({
  playerId,
  stats,
  initialSurveyStats,
  initialSurveyCount = 0,
}) => {
  const [surveyStats, setSurveyStats] = useState<Partial<PlayerStats> | undefined>(initialSurveyStats);
  const [surveyCount, setSurveyCount] = useState(initialSurveyCount);

  const hasSurvey = useMemo(() => surveyCount > 0 && !!surveyStats, [surveyCount, surveyStats]);

  return (
    <div className="space-y-6">
      <PlayerStatList
        stats={stats}
        surveyStats={surveyStats}
        surveyCount={surveyCount}
      />

      <PlayerRatingForm
        playerId={playerId}
        initialAverages={hasSurvey ? (surveyStats as PlayerAttributeValues) : undefined}
        initialCount={surveyCount}
        onSubmitted={({ averages, ratingCount }) => {
          setSurveyStats(averages);
          setSurveyCount(ratingCount);
        }}
      />
    </div>
  );
};
