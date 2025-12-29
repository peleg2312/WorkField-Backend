import { Injectable, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class HealthService {
    constructor(
        @Inject('SUPABASE_CLIENT')
        private readonly supabase: SupabaseClient,
    ) { }

    async checkHealth() {
        const healthStatus: any = {
            status: 'ok',
            timestamp: new Date().toISOString(),
            services: {
                server: {
                    status: 'up',
                    uptime: process.uptime(),
                    memoryUsage: process.memoryUsage(),
                },
                database: {
                    status: 'checking',
                },
            },
        };

        try {
            // Perform a simple query to verify database connectivity
            // Using head: true means we don't fetch any actual data, just check if the table is accessible
            const { error } = await this.supabase
                .from('jobs')
                .select('*', { count: 'exact', head: true })
                .limit(1);

            if (error) {
                healthStatus.services.database.status = 'down';
                healthStatus.services.database.error = error.message;
                healthStatus.status = 'error';
            } else {
                healthStatus.services.database.status = 'up';
            }
        } catch (err) {
            healthStatus.services.database.status = 'down';
            healthStatus.services.database.error = err.message;
            healthStatus.status = 'error';
        }

        return healthStatus;
    }
}
