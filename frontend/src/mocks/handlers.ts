import { authHandlers } from './handlers/authHandlers';
import { applicationHandlers } from './handlers/applicationHandlers';
import { dashboardHandlers } from './handlers/dashboardHandlers';
import { taskHandlers } from './handlers/taskHandlers';
import { jdHandlers } from './handlers/jdHandlers';
import { insightsHandlers } from './handlers/insightsHandlers';

export const handlers = [
    ...authHandlers,
    ...applicationHandlers,
    ...dashboardHandlers,
    ...taskHandlers,
    ...jdHandlers,
    ...insightsHandlers,
];
