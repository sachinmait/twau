import { CheckCircle2, Edit3, Printer } from 'lucide-react';
import {
  evaluateAdaptiveTaskResponse,
  type TaskAttemptRecord,
} from '@/features/adaptive/adaptiveEngine';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import type { BinaryAnswer } from '@/features/engines/binary/binaryEngine';
import type { BlocksProgramAnswer } from '@/features/engines/blocks/blocksEngine';
import type { CapstoneAnswer } from '@/features/engines/capstone/capstoneEngine';
import type { ChartAnswer } from '@/features/engines/chart/chartEngine';
import type { ClassifierDemoAnswer } from '@/features/engines/classifierDemo/classifierDemoEngine';
import type { DataCleanAnswer } from '@/features/engines/dataClean/dataCleanEngine';
import type { EcosystemAnswer } from '@/features/engines/ecosystem/ecosystemEngine';
import type { EthicsAnswer } from '@/features/engines/ethics/ethicsEngine';
import type { FactCheckAnswer } from '@/features/engines/factCheck/factCheckEngine';
import type { GridDirection } from '@/features/engines/grid/gridEngine';
import type { IpoAnswer } from '@/features/engines/ipo/ipoEngine';
import type { IrrigationAnswer } from '@/features/engines/irrigation/irrigationEngine';
import type { MediaCheckAnswer } from '@/features/engines/mediaCheck/mediaCheckEngine';
import type { NeuralAnswer } from '@/features/engines/neural/neuralEngine';
import type { PixelsEdgesAnswer } from '@/features/engines/pixelsEdges/pixelsEdgesEngine';
import type { PrivacyAnswer } from '@/features/engines/privacy/privacyEngine';
import type { PromptEthicsAnswer } from '@/features/engines/promptEthics/promptEthicsEngine';
import type { RuleVsExampleAnswer } from '@/features/engines/ruleVsExample/ruleVsExampleEngine';
import type { SortPatternAnswer } from '@/features/engines/sortPattern/sortPatternEngine';
import type { TextClassifierAnswer } from '@/features/engines/textClassifier/textClassifierEngine';
import type { TextPredictAnswer } from '@/features/engines/textPredict/textPredictEngine';
import type { TrafficPhase } from '@/features/engines/traffic/trafficEngine';
import type { TreeBuilderAnswer } from '@/features/engines/tree/treeEngine';
import type {
  ArtifactAnswer,
  MissionDraft,
  ReflectionAnswer,
  TaskCheckRecord,
} from '@/features/progress/storage';
import { BinaryTask } from './components/BinaryTask';
import { BlocksTask } from './components/BlocksTask';
import { CapstoneTask } from './components/CapstoneTask';
import { ChartTask } from './components/ChartTask';
import { ChoiceTask } from './components/ChoiceTask';
import { ClassifierDemoTask } from './components/ClassifierDemoTask';
import { ClassifierLabTask } from './components/ClassifierLabTask';
import { DataCleanTask } from './components/DataCleanTask';
import { EcosystemTask } from './components/EcosystemTask';
import { EthicsTask } from './components/EthicsTask';
import { FactCheckTask } from './components/FactCheckTask';
import { FairnessLabTask } from './components/FairnessLabTask';
import { FlowchartArtifactTask } from './components/FlowchartArtifactTask';
import { GridTask } from './components/GridTask';
import { IpoTask } from './components/IpoTask';
import { IrrigationTask } from './components/IrrigationTask';
import { MatchTask } from './components/MatchTask';
import { MediaCheckTask } from './components/MediaCheckTask';
import { NeuralTask } from './components/NeuralTask';
import { PixelsEdgesTask } from './components/PixelsEdgesTask';
import { PrivacyTask } from './components/PrivacyTask';
import { PromptEthicsTask } from './components/PromptEthicsTask';
import { ReflectionTask } from './components/ReflectionTask';
import { ReorderTask } from './components/ReorderTask';
import { RuleVsExampleTask } from './components/RuleVsExampleTask';
import { SortPatternTask } from './components/SortPatternTask';
import { TextClassifierTask } from './components/TextClassifierTask';
import { TextPredictTask } from './components/TextPredictTask';
import { TrafficTask } from './components/TrafficTask';
import { TreeTask } from './components/TreeTask';
import type {
  ClassifierLabAnswer,
  FairnessLabAnswer,
  MissionLessonConfig,
  MissionStepId,
  WorksheetTaskConfig,
} from './types';

interface WorksheetCanvasProps {
  config: MissionLessonConfig;
  draft: MissionDraft;
  stepFilter: MissionStepId;
  onUpdateDraft: (updater: (prev: MissionDraft) => MissionDraft) => void;
}

export function WorksheetCanvas({
  config,
  draft,
  stepFilter,
  onUpdateDraft,
}: WorksheetCanvasProps) {
  const tasks = config.worksheet.filter((t) => t.step === stepFilter);

  const setAnswer = (taskId: string, value: unknown) => {
    onUpdateDraft((prev) => ({
      ...prev,
      answers: { ...prev.answers, [taskId]: value },
    }));
  };

  const setCheck = (taskId: string, record: TaskCheckRecord, isReplay = false) => {
    onUpdateDraft((prev) => {
      const prevMetrics: TaskAttemptRecord = prev.attemptMetrics?.[taskId] ?? {
        attempts: 0,
        consecutiveIncorrect: 0,
        maxHintLevelUsed: 0,
        lastUpdatedAt: prev.updatedAt,
      };
      const nextMetrics: TaskAttemptRecord = {
        attempts: prevMetrics.attempts + 1,
        consecutiveIncorrect: record.passed ? 0 : prevMetrics.consecutiveIncorrect + 1,
        maxHintLevelUsed: record.assisted ? Math.max(prevMetrics.maxHintLevelUsed, 4) : prevMetrics.maxHintLevelUsed,
        lastUpdatedAt: new Date().toISOString(),
      };

      return {
        ...prev,
        checks: { ...prev.checks, [taskId]: record },
        attemptMetrics: { ...(prev.attemptMetrics ?? {}), [taskId]: nextMetrics },
        replaySolvedIndependent:
          isReplay && record.passed && !record.assisted
            ? { ...prev.replaySolvedIndependent, [taskId]: true }
            : prev.replaySolvedIndependent,
      };
    });
  };

  const toggleReplay = (taskId: string, active: boolean) => {
    onUpdateDraft((prev) => ({
      ...prev,
      replayActive: { ...prev.replayActive, [taskId]: active },
      answers: { ...prev.answers, [taskId]: undefined },
    }));
  };

  const renderTask = (task: WorksheetTaskConfig) => {
    const checkRecord = draft.checks[task.id];
    const saved = draft.answers[task.id];

    switch (task.type) {
      case 'choice':
        return (
          <ChoiceTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={typeof saved === 'string' ? saved : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'reorder':
        return (
          <ReorderTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedOrder={Array.isArray(saved) ? (saved as string[]) : null}
            checkRecord={checkRecord}
            replayActive={Boolean(draft.replayActive[task.id])}
            onToggleReplay={(active) => toggleReplay(task.id, active)}
            onChange={(order) => setAnswer(task.id, order)}
            onCheck={(rec, isReplay) => setCheck(task.id, rec, isReplay)}
          />
        );
      case 'grid':
        return (
          <GridTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedCommands={Array.isArray(saved) ? (saved as GridDirection[]) : null}
            checkRecord={checkRecord}
            replayActive={Boolean(draft.replayActive[task.id])}
            onToggleReplay={(active) => toggleReplay(task.id, active)}
            onChange={(cmds) => setAnswer(task.id, cmds)}
            onCheck={(rec, isReplay) => setCheck(task.id, rec, isReplay)}
          />
        );
      case 'match':
        return (
          <MatchTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedPairs={
              saved && typeof saved === 'object' && !Array.isArray(saved)
                ? (saved as Record<string, string>)
                : {}
            }
            checkRecord={checkRecord}
            onChange={(pairs) => setAnswer(task.id, pairs)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'sort-pattern':
        return (
          <SortPatternTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as SortPatternAnswer) : null}
            checkRecord={checkRecord}
            replayActive={Boolean(draft.replayActive[task.id])}
            onToggleReplay={(active) => toggleReplay(task.id, active)}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec, isReplay) => setCheck(task.id, rec, isReplay)}
          />
        );
      case 'tree':
        return (
          <TreeTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as TreeBuilderAnswer) : null}
            checkRecord={checkRecord}
            replayActive={Boolean(draft.replayActive[task.id])}
            onToggleReplay={(active) => toggleReplay(task.id, active)}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec, isReplay) => setCheck(task.id, rec, isReplay)}
          />
        );
      case 'ipo':
        return (
          <IpoTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as IpoAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'blocks':
        return (
          <BlocksTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as BlocksProgramAnswer) : null}
            checkRecord={checkRecord}
            replayActive={Boolean(draft.replayActive[task.id])}
            onToggleReplay={(active) => toggleReplay(task.id, active)}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec, isReplay) => setCheck(task.id, rec, isReplay)}
          />
        );
      case 'privacy':
        return (
          <PrivacyTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as PrivacyAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'traffic':
        return (
          <TrafficTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={Array.isArray(saved) ? (saved as TrafficPhase[]) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'binary':
        return (
          <BinaryTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as BinaryAnswer) : null}
            checkRecord={checkRecord}
            replayActive={Boolean(draft.replayActive[task.id])}
            onToggleReplay={(active) => toggleReplay(task.id, active)}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec, isReplay) => setCheck(task.id, rec, isReplay)}
          />
        );
      case 'chart':
        return (
          <ChartTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as ChartAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'rule-vs-example':
        return (
          <RuleVsExampleTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as RuleVsExampleAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'classifier-demo':
        return (
          <ClassifierDemoTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as ClassifierDemoAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'media-check':
        return (
          <MediaCheckTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as MediaCheckAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'ecosystem':
        return (
          <EcosystemTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as EcosystemAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'irrigation':
        return (
          <IrrigationTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as IrrigationAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'data-clean':
        return (
          <DataCleanTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as DataCleanAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'classifier-lab':
        return (
          <ClassifierLabTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as ClassifierLabAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'fairness-lab':
        return (
          <FairnessLabTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as FairnessLabAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'ethics':
        return (
          <EthicsTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as EthicsAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'pixels-edges':
        return (
          <PixelsEdgesTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as PixelsEdgesAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'neural':
        return (
          <NeuralTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as NeuralAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'text-classifier':
        return (
          <TextClassifierTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as TextClassifierAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'text-predict':
        return (
          <TextPredictTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as TextPredictAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'fact-check':
        return (
          <FactCheckTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as FactCheckAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'prompt-ethics':
        return (
          <PromptEthicsTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as PromptEthicsAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'capstone':
        return (
          <CapstoneTask
            key={task.id}
            task={task}
            mode={draft.mode}
            savedValue={saved && typeof saved === 'object' ? (saved as CapstoneAnswer) : null}
            checkRecord={checkRecord}
            onChange={(val) => setAnswer(task.id, val)}
            onCheck={(rec) => setCheck(task.id, rec)}
          />
        );
      case 'reflection': {
        const val: ReflectionAnswer =
          saved && typeof saved === 'object'
            ? (saved as ReflectionAnswer)
            : { selectedStem: '', text: '', teacherObserved: false };
        return (
          <ReflectionTask
            key={task.id}
            task={task}
            value={val}
            checkRecord={checkRecord}
            onChange={(next) => setAnswer(task.id, next)}
            onSubmit={(rec) => setCheck(task.id, rec)}
          />
        );
      }
      case 'artifact': {
        const val: ArtifactAnswer =
          saved && typeof saved === 'object'
            ? (saved as ArtifactAnswer)
            : { title: `${config.title} Artifact`, steps: [] };
        return (
          <FlowchartArtifactTask
            key={task.id}
            task={task}
            value={val}
            checkRecord={checkRecord}
            onChange={(next) => setAnswer(task.id, next)}
            onSubmit={(rec) => setCheck(task.id, rec)}
          />
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="stack-md">
      {tasks.map((t) => {
        const rec = draft.checks[t.id];
        const attempt = draft.attemptMetrics?.[t.id];
        const adaptive = evaluateAdaptiveTaskResponse(
          rec,
          attempt,
          Boolean(draft.replaySolvedIndependent[t.id]),
        );
        const showAdaptiveCard =
          t.type !== 'reflection' &&
          t.type !== 'artifact' &&
          rec !== undefined &&
          adaptive.actionType !== 'neutral';
        const mentor = COMPANIONS[adaptive.mentorId];
        const hasReplayVariant = 'replayVariant' in t && Boolean(t.replayVariant);

        return (
          <div key={t.id} className="stack-sm">
            {renderTask(t)}
            {showAdaptiveCard && (
              <div
                className="adaptive-mentor-strip no-print"
                role="status"
                aria-live="polite"
              >
                <CompanionAvatar
                  companionId={mentor.id}
                  expression={adaptive.expression}
                  size={48}
                />
                <div className="stack-sm" style={{ gap: 4, flex: 1 }}>
                  <div className="meta-row" style={{ gap: 8 }}>
                    <strong>
                      {mentor.name} · {mentor.mentorTitle}
                    </strong>
                    <span className="pill">{adaptive.headline}</span>
                    {attempt && (
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                        Attempts: {attempt.attempts}
                      </span>
                    )}
                  </div>
                  <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                    {adaptive.message}
                  </p>
                  {adaptive.offerFreshPractice && hasReplayVariant && !draft.replayActive[t.id] && (
                    <div>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => toggleReplay(t.id, true)}
                      >
                        Try a fresh practice variant independently
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface ReviewMyWorkProps {
  config: MissionLessonConfig;
  draft: MissionDraft;
  onJumpToStep: (step: MissionStepId) => void;
}

export function ReviewMyWorkPanel({ config, draft, onJumpToStep }: ReviewMyWorkProps) {
  return (
    <section className="card stack-md" aria-labelledby="review-work-heading">
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <h2 id="review-work-heading" style={{ marginBottom: 0 }}>
          Review My Work — {config.missionId}
        </h2>
        <button type="button" className="btn btn-secondary no-print" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" />
          <span>Print Full Worksheet (A4)</span>
        </button>
      </div>

      <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
        Every task stays editable inside the app. Objective checks and human-reviewed reflections
        are shown separately so you always know what is verified and what is ready for teacher
        review.
      </p>

      <div className="stack-sm">
        <div className="review-row">
          <div>
            <strong>Offline Classroom Observation</strong>
            <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
              {draft.offlineObservation.trim() || 'No offline note recorded yet.'}
            </p>
          </div>
          <div className="meta-row no-print">
            <span className={`pill ${draft.offlineCompleted ? 'pill-ok' : ''}`}>
              {draft.offlineCompleted ? 'Recorded offline work' : 'Optional'}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onJumpToStep('offline')}
            >
              <Edit3 size={16} aria-hidden="true" />
              <span>Edit</span>
            </button>
          </div>
        </div>

        {config.worksheet.map((task) => {
          const rec = draft.checks[task.id];
          const statusLabel = !rec
            ? 'Draft / Not checked yet'
            : rec.status === 'checked'
              ? rec.assisted
                ? 'Passed (Assisted)'
                : 'Passed Independently'
              : rec.status === 'review-pending'
                ? draft.teacherReviewed
                  ? 'Teacher Reviewed Locally'
                  : 'Submitted · Teacher Review Pending'
                : 'Needs Revision';

          return (
            <div key={task.id} className="review-row">
              <div>
                <strong>
                  {task.id.toUpperCase()} ({task.step}): {task.prompt}
                </strong>
                {rec && (
                  <p
                    style={{
                      marginBottom: 0,
                      fontSize: 'var(--text-sm)',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {rec.feedback}
                  </p>
                )}
              </div>
              <div className="meta-row no-print">
                <span
                  className={`pill ${
                    rec?.status === 'checked' || rec?.status === 'review-pending'
                      ? 'pill-ok'
                      : rec?.status === 'needs-revision'
                        ? 'pill-warn'
                        : ''
                  }`}
                >
                  {rec?.status === 'checked' && <CheckCircle2 size={14} aria-hidden="true" />}
                  <span>{statusLabel}</span>
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onJumpToStep(task.step)}
                >
                  <Edit3 size={16} aria-hidden="true" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
