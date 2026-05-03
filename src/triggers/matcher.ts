import { Runbook } from '../core/types';

export class TriggerMatcher {
  static match(labels: Record<string, string>, runbooks: Runbook[]): Runbook | null {
    // Simple label-based matching. 
    // In a production scenario, we might want to support regex or priority-ordered matching.
    return runbooks.find(runbook => {
      if (runbook.trigger.source !== 'alertmanager') return false;
      
      const matchCriteria = runbook.trigger.match;
      return Object.entries(matchCriteria).every(([key, value]) => {
        return labels[key] === value;
      });
    }) || null;
  }
}
