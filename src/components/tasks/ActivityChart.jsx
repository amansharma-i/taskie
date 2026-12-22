import { useState } from 'react';
import { Box, Card, Typography } from '@mui/material';

export default function ActivityChart({ activity = [], completionRate = 0 }) {
  const [hovered, setHovered] = useState(null);
  const maxVal = Math.max(
    4,
    ...activity.map((d) => Math.max(d.created || 0, d.completed || 0))
  );

  const totalCompleted = activity.reduce((acc, d) => acc + (d.completed || 0), 0);
  const totalCreated = activity.reduce((acc, d) => acc + (d.created || 0), 0);

  return (
    <Card
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography sx={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)' }}>
            7-day activity
          </Typography>
          <Typography sx={{ fontSize: 13, color: 'var(--text-muted)', mt: 0.25 }}>
            <span className="mono tabular">{totalCompleted}</span> completed of{' '}
            <span className="mono tabular">{totalCreated}</span> created this week
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: 'var(--bg-raised)', border: '1px solid var(--border-strong)' }} />
            <Typography sx={{ fontSize: 12, color: 'var(--text-muted)' }}>Created</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: 'var(--accent)' }} />
            <Typography sx={{ fontSize: 12, color: 'var(--text-muted)' }}>Completed</Typography>
          </Box>
          <Typography className="mono tabular" sx={{ fontSize: 12, color: 'var(--text-secondary)', pl: 1, borderLeft: '1px solid var(--border-hairline)' }}>
            {completionRate}% overall
          </Typography>
        </Box>
      </Box>

      <Box sx={{ position: 'relative', height: 180, display: 'flex', alignItems: 'flex-end', gap: 1.5, pt: 2 }}>
        <Box sx={{ position: 'absolute', inset: 0, bottom: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
          {[0, 1, 2].map((line) => (
            <Box key={line} sx={{ borderTop: '1px dashed var(--border-hairline)', width: '100%' }} />
          ))}
        </Box>

        {activity.map((day, idx) => {
          const createdPct = Math.round(((day.created || 0) / maxVal) * 100);
          const completedPct = Math.round(((day.completed || 0) / maxVal) * 100);
          const isHovered = hovered === idx;

          return (
            <Box
              key={day.date}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              sx={{
                flex: 1,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {isHovered && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: -6,
                    px: 1,
                    py: 0.5,
                    borderRadius: '6px',
                    bgcolor: 'var(--bg-raised)',
                    border: '1px solid var(--border-strong)',
                    whiteSpace: 'nowrap',
                    zIndex: 2,
                  }}
                >
                  <Typography className="mono tabular" sx={{ fontSize: 11, color: 'var(--text-primary)' }}>
                    {day.completed} done / {day.created} new
                  </Typography>
                </Box>
              )}

              <Box
                sx={{
                  width: '100%',
                  maxWidth: 44,
                  height: 'calc(100% - 24px)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  gap: '4px',
                  pb: 0.5,
                }}
              >
                <Box
                  sx={{
                    width: '42%',
                    height: `${Math.max(createdPct, day.created > 0 ? 8 : 3)}%`,
                    bgcolor: 'var(--bg-raised)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '4px 4px 2px 2px',
                    transition: 'height 300ms var(--ease-out)',
                  }}
                />
                <Box
                  sx={{
                    width: '42%',
                    height: `${Math.max(completedPct, day.completed > 0 ? 8 : 3)}%`,
                    bgcolor: day.completed > 0 ? 'var(--accent)' : 'var(--border-hairline)',
                    borderRadius: '4px 4px 2px 2px',
                    transition: 'height 300ms var(--ease-out)',
                  }}
                />
              </Box>

              <Typography
                className="mono"
                sx={{
                  fontSize: 11.5,
                  color: isHovered ? 'var(--text-primary)' : 'var(--text-muted)',
                  height: 20,
                  lineHeight: '20px',
                }}
              >
                {day.label}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Card>
  );
}
