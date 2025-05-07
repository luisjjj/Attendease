
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button as MuiButton, Card as MuiCard, CardContent as MuiCardContent, CardHeader as MuiCardHeader, Typography, Grid, Box, Container } from '@mui/material';
import { CheckSquare, ShieldCheck, Users } from 'lucide-react';
import { Logo } from '@/components/common/logo';

export default function LandingPage() {
  const [currentYear, setCurrentYear] = useState<string | number>('');

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', 
      // Replicating gradient if MUI's CssBaseline doesn't cover it as desired.
      // Alternatively, manage via theme.palette.background.default or CssBaseline override.
      // For now, let's apply a simpler background from the theme.
      // bgcolor: 'background.default' // This will be applied by CssBaseline
    }}>
      <Container component="header" sx={{ py: 3 }}>
        <Logo />
      </Container>

      <Container component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', py: {xs: 4, md: 6} }}>
        <Typography variant="h1" component="h1" sx={{ fontWeight: 'bold', mb: 3, fontSize: { xs: '2.5rem', sm: '3rem', md: '3.75rem' } }}>
          Welcome to <Typography component="span" variant="inherit" color="primary">AttendEase</Typography>
        </Typography>
        <Typography variant="h6" component="p" color="text.secondary" sx={{ maxWidth: '42rem', mb: 6 }}>
          Streamline student attendance tracking with our intuitive and powerful platform. Perfect for educational institutions of all sizes.
        </Typography>
        
        <Grid container spacing={4} sx={{ maxWidth: '60rem', width: '100%', mb: 8 }}>
          <Grid item xs={12} md={6}>
            <MuiCard sx={{ 
              height: '100%', display: 'flex', flexDirection: 'column',
              boxShadow: 3, 
              transition: 'all 0.3s ease-in-out',
              border: '2px solid transparent',
              '&:hover': { boxShadow: 6, borderColor: 'secondary.main' } 
            }}>
              <MuiCardHeader
                title={
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                      {/* Using theme.palette.secondary.main for accent color */}
                      <Users size={48} style={{ color: 'var(--mui-palette-secondary-main)' }} />
                    </Box>
                    <Typography variant="h5" component="div" sx={{ textAlign: 'center' }}>Student Portal</Typography>
                  </Box>
                }
                subheader={
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 0.5 }}>
                    Mark your attendance, view your schedule, and track your progress.
                  </Typography>
                }
                sx={{pb: 0}}
              />
              <MuiCardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', pt: 2 }}>
                <MuiButton
                  component={Link}
                  href="/student/dashboard"
                  variant="contained"
                  color="secondary"
                  size="large"
                  sx={{ mt: 'auto', width: { xs: '100%', sm: 'auto' } }}
                >
                  Go to Student Portal
                </MuiButton>
              </MuiCardContent>
            </MuiCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <MuiCard sx={{ 
              height: '100%', display: 'flex', flexDirection: 'column',
              boxShadow: 3, 
              transition: 'all 0.3s ease-in-out',
              border: '2px solid transparent',
              '&:hover': { boxShadow: 6, borderColor: 'primary.main' } 
            }}>
              <MuiCardHeader
                title={
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                      <ShieldCheck size={48} style={{ color: 'var(--mui-palette-primary-main)' }} />
                    </Box>
                    <Typography variant="h5" component="div" sx={{ textAlign: 'center' }}>Admin Portal</Typography>
                  </Box>
                }
                subheader={
                   <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 0.5 }}>
                    Manage classes, oversee attendance analytics, and support your students.
                  </Typography>
                }
                sx={{pb: 0}}
              />
              <MuiCardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', pt: 2 }}>
                <MuiButton
                  component={Link}
                  href="/admin/dashboard"
                  variant="contained"
                  color="primary"
                  size="large"
                  sx={{ mt: 'auto', width: { xs: '100%', sm: 'auto' } }}
                >
                  Go to Admin Portal
                </MuiButton>
              </MuiCardContent>
            </MuiCard>
          </Grid>
        </Grid>

        <MuiCard sx={{ p: {xs: 2, sm:3}, bgcolor: 'background.paper', width: '100%', maxWidth: '50rem', boxShadow: 1 }}>
          <Typography variant="h5" component="h2" sx={{ mb: 2, textAlign: 'center', fontWeight: 'medium' }}>
            Key Features
          </Typography>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, '& li': { display: 'flex', alignItems: 'flex-start', mb: 1.5 } }}>
            {[
              "Easy Attendance Marking: Students can quickly mark their presence for classes.",
              "Comprehensive Analytics: Admins get insights into attendance rates and trends.",
              "Flexible Class Management: Easily add, edit, and manage class schedules.",
              "Timetable Integration: Automated reminders and schedule displays.",
              "Absence Notifications: Keep students informed about their absences."
            ].map((feature, index) => (
              <li key={index}>
                <CheckSquare size={20} style={{ color: 'var(--mui-palette-primary-main)', marginRight: '12px', marginTop: '4px', flexShrink: 0 }} />
                <Typography variant="body1" color="text.secondary">
                  <Typography component="span" fontWeight="medium" color="text.primary">
                    {feature.split(':')[0]}:
                  </Typography>
                  {feature.substring(feature.indexOf(':') + 1)}
                </Typography>
              </li>
            ))}
          </Box>
        </MuiCard>
      </Container>

      <Box component="footer" sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          &copy; {currentYear} AttendEase. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
}
