import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  GitBranch,
  Terminal,
  Container,
  Rocket,
  ShieldCheck,
  MinusCircle
} from 'lucide-react';

const STAGES = [
  { key: 'source', label: 'Source', icon: GitBranch, subStates: ['pending', 'queued', 'checking_source', 'checkout'] },
  { key: 'build', label: 'Build', icon: Terminal, subStates: ['installing_dependencies', 'building', 'validating_output'] },
  { key: 'containerize', label: 'Docker', icon: Container, subStates: ['docker_building'], optional: true },
  { key: 'deploy', label: 'Vercel Deploy', icon: Rocket, subStates: ['deploying'] },
  { key: 'verify', label: 'Verify', icon: ShieldCheck, subStates: ['verifying_deployment'] },
];

export const StageProgressionBar = ({ status, currentStage = null, executionEvents = [] }) => {
  const isFailed = status === 'failed';
  const isCancelled = status === 'cancelled';
  const isSuccess = status === 'success';

  const dockerSkipped = executionEvents.some(
    (e) => (e.stage === 'docker_building' || e.stage === 'docker') && e.status === 'skipped'
  );

  const getStageState = (stageKey) => {
    if (isCancelled && (!currentStage || currentStage === 'cancelled')) {
      return 'cancelled';
    }

    if (stageKey === 'containerize' && dockerSkipped) {
      return 'skipped';
    }

    if (isSuccess) {
      if (stageKey === 'containerize' && dockerSkipped) return 'skipped';
      return 'completed';
    }

    // Map currentStage string to macro stage
    let activeMacro = 'source';
    if (['installing_dependencies', 'building', 'validating_output'].includes(currentStage)) {
      activeMacro = 'build';
    } else if (currentStage === 'docker_building') {
      activeMacro = 'containerize';
    } else if (currentStage === 'deploying') {
      activeMacro = 'deploy';
    } else if (currentStage === 'verifying_deployment') {
      activeMacro = 'verify';
    }

    const order = ['source', 'build', 'containerize', 'deploy', 'verify'];
    const activeIdx = order.indexOf(activeMacro);
    const thisIdx = order.indexOf(stageKey);

    if (thisIdx < activeIdx) {
      return 'completed';
    } else if (thisIdx === activeIdx) {
      if (isFailed) return 'failed';
      if (isCancelled) return 'cancelled';
      return 'active';
    } else {
      return 'pending';
    }
  };

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Connecting line */}
        <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-200 -translate-y-1/2 z-0" />

        {STAGES.map((stg) => {
          const state = getStageState(stg.key);
          const Icon = stg.icon;

          let badgeStyle = 'bg-white border-slate-200 text-slate-400 shadow-xs';
          let iconContent = <Clock className="w-4 h-4 text-slate-400" />;

          if (state === 'completed') {
            badgeStyle = 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-xs';
            iconContent = <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
          } else if (state === 'active') {
            badgeStyle = 'bg-blue-50 border-blue-500 text-blue-700 ring-2 ring-blue-500/20 shadow-xs animate-pulse';
            iconContent = <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />;
          } else if (state === 'failed') {
            badgeStyle = 'bg-red-50 border-red-300 text-red-700 shadow-xs';
            iconContent = <XCircle className="w-4 h-4 text-red-600" />;
          } else if (state === 'cancelled') {
            badgeStyle = 'bg-amber-50 border-amber-300 text-amber-800 shadow-xs';
            iconContent = <MinusCircle className="w-4 h-4 text-amber-600" />;
          } else if (state === 'skipped') {
            badgeStyle = 'bg-slate-50 border-slate-200 text-slate-400 border-dashed';
            iconContent = <MinusCircle className="w-4 h-4 text-slate-400" />;
          }

          return (
            <div key={stg.key} className="flex flex-col items-center relative z-10 group">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300 ${badgeStyle}`}
              >
                {state === 'active' ? iconContent : <Icon className="w-4 h-4" />}
              </div>
              <div className="mt-2 text-center">
                <span
                  className={`text-xs font-semibold block transition-colors ${
                    state === 'active'
                      ? 'text-blue-600'
                      : state === 'completed'
                      ? 'text-emerald-700'
                      : state === 'failed'
                      ? 'text-red-700'
                      : 'text-slate-600'
                  }`}
                >
                  {stg.label}
                </span>
                <span className="text-[10px] text-slate-400 capitalize font-medium">
                  {state}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StageProgressionBar;
