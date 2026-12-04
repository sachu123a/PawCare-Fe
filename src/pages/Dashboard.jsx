import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Stack,
  Chip,
  Alert,
} from '@mui/material';

import PetsIcon from '@mui/icons-material/Pets';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import AssignmentLateOutlinedIcon from '@mui/icons-material/AssignmentLateOutlined';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import DashboardCard from '../components/DashboardCard';
import StatusChip from '../components/StatusChip';

import {
  ADOPTION_TRENDS_DATA,
  SPECIES_DISTRIBUTION,
} from '../data/mockData';

import {
  getAnimals,
  getAdoptionRequests,
} from '../services/AnimalApi';

const SPECIES_COLORS = [
  '#1B4332',
  '#40916C',
  '#74C69D',
  '#D48B28',
  '#0284C7',
  '#B7C9B0',
];

const normalizeStatus = (value) =>
  String(value || '').trim().toLowerCase();

const getAnimalStatus = (animal) =>
  normalizeStatus(animal.adoptionStatus || animal.status);

const getAnimalDate = (animal) =>
  animal.createdAt ||
  animal.createdDate ||
  animal.admissionDate ||
  animal.dateAdded ||
  animal.date ||
  '';

const getRequestDate = (request) =>
  request.requestDate ||
  request.createdAt ||
  request.applicationDate ||
  '';

const getAnimalImage = (animal) =>
  animal.image || animal.imageUrl || animal.photo || '';

const getAnimalType = (animal) =>
  animal.type || animal.species || 'Other';

const getAnimalName = (request, animals) => {
  if (request.animalName) return request.animalName;

  const animal = animals.find(
    (item) => String(item.id) === String(request.animalId)
  );

  return animal?.name || 'Unknown Animal';
};

const getRequestAnimal = (request, animals) =>
  animals.find(
    (item) => String(item.id) === String(request.animalId)
  );

const formatDate = (dateValue) => {
  if (!dateValue) return '—';

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return dateValue;

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [animals, setAnimals] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    let isFirstLoad = true;

    const loadDashboard = async () => {
      try {
        const [animalsResponse, requestsResponse] = await Promise.all([
          getAnimals(),
          getAdoptionRequests(),
        ]);

        if (!isMounted) return;

        setAnimals(
          Array.isArray(animalsResponse.data)
            ? animalsResponse.data
            : []
        );

        setRequests(
          Array.isArray(requestsResponse.data)
            ? requestsResponse.data
            : []
        );

        setError('');
      } catch (err) {
        console.error('Dashboard data loading failed:', err);

        if (isMounted) {
          setError(
            'Unable to load dashboard data. Please make sure JSON Server is running on port 3000.'
          );
        }
      } finally {
        if (isMounted && isFirstLoad) {
          setLoading(false);
          isFirstLoad = false;
        }
      }
    };

    loadDashboard();

    const intervalId = setInterval(loadDashboard, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);


  const totalAnimals = animals.length;

  const availableAnimals = animals.filter((animal) =>
    ['available', 'available for adoption'].includes(
      getAnimalStatus(animal)
    )
  ).length;

  const adoptedAnimals = animals.filter((animal) =>
    ['adopted', 'rehomed'].includes(getAnimalStatus(animal))
  ).length;

  const pendingRequests = requests.filter((request) =>
    ['pending', 'under review'].includes(
      normalizeStatus(request.status)
    )
  ).length;


  const recentAnimals = [...animals]
    .sort((a, b) => {
      const dateA = new Date(getAnimalDate(a) || 0).getTime();
      const dateB = new Date(getAnimalDate(b) || 0).getTime();

      if (dateA && dateB && dateA !== dateB) {
        return dateB - dateA;
      }

      return Number(b.id) - Number(a.id);
    })
    .slice(0, 4);

  const recentRequests = [...requests]
    .sort((a, b) => {
      const dateA = new Date(getRequestDate(a) || 0).getTime();
      const dateB = new Date(getRequestDate(b) || 0).getTime();

      if (dateA && dateB && dateA !== dateB) {
        return dateB - dateA;
      }

      return Number(b.id) - Number(a.id);
    })
    .slice(0, 5);

 
  const currentYear = new Date().getFullYear();

 
  const speciesDistribution = SPECIES_DISTRIBUTION.map(
    (item, index) => ({
      ...item,
      color:
        item.color ||
        SPECIES_COLORS[index % SPECIES_COLORS.length],
    })
  );

  return (
    <Box>
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {/* Welcome Banner & Quick Action Buttons */}
      <Box
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 4,
          background:
            'linear-gradient(135deg, #1B4332 0%, #2D6A4F 60%, #40916C 100%)',
          color: '#FFFFFF',
          boxShadow: '0 12px 30px rgba(27, 67, 50, 0.18)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            right: -20,
            bottom: -30,
            opacity: 0.08,
            color: '#FFFFFF',
            transform: 'rotate(-15deg)',
          }}
        >
          <PetsIcon sx={{ fontSize: 260 }} />
        </Box>

        <Grid container alignItems="center" spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Chip
              label="Shelter Live Status: All Systems Operational"
              size="small"
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: '0.75rem',
                backdropFilter: 'blur(4px)',
                mb: 1.5,
              }}
            />

            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.75rem', sm: '2.4rem' },
                letterSpacing: '-0.02em',
                mb: 1,
                lineHeight: 1.2,
              }}
            >
              Welcome back, Admin!
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: { xs: '0.95rem', sm: '1.05rem' },
                maxWidth: 600,
              }}
            >
              PawCare currently shelters{' '}
              <strong>{loading ? '...' : totalAnimals} animals</strong>{' '}
              across all units. You have{' '}
              <strong>
                {loading ? '...' : pendingRequests} adoption requests
              </strong>{' '}
              waiting for your evaluation.
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              justifyContent={{ xs: 'flex-start', md: 'flex-end' }}
            >
              <Button
                variant="contained"
                startIcon={<AddCircleOutlineIcon />}
                onClick={() => navigate('/animals/add')}
                sx={{
                  backgroundColor: '#FFFFFF',
                  color: '#1B4332',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  py: 1.2,
                  px: 2.5,
                  '&:hover': { backgroundColor: '#F3EFE6' },
                }}
              >
                Register Animal
              </Button>

              <Button
                variant="outlined"
                startIcon={<PetsIcon />}
                onClick={() => navigate('/animals')}
                sx={{
                  color: '#FFFFFF',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  py: 1.2,
                  px: 2,
                  '&:hover': {
                    borderColor: '#FFFFFF',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                View Animals
              </Button>

              <Button
                variant="outlined"
                startIcon={<VolunteerActivismIcon />}
                onClick={() => navigate('/adoption-requests')}
                sx={{
                  color: '#FFFFFF',
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  py: 1.2,
                  px: 2,
                  '&:hover': {
                    borderColor: '#FFFFFF',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Requests
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* 4 Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <DashboardCard
            title="Total Animals"
            value={loading ? '...' : totalAnimals}
            change="Current database total"
            icon={PetsIcon}
            iconBg="rgba(27, 67, 50, 0.1)"
            iconColor="#1B4332"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <DashboardCard
            title="Available Animals"
            value={loading ? '...' : availableAnimals}
            change="Ready for adoption"
            icon={CheckCircleOutlineIcon}
            iconBg="rgba(64, 145, 108, 0.1)"
            iconColor="#40916C"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <DashboardCard
            title="Adopted Animals"
            value={loading ? '...' : adoptedAnimals}
            change="Successfully adopted"
            icon={FavoriteBorderIcon}
            iconBg="rgba(2, 132, 199, 0.1)"
            iconColor="#0284C7"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <DashboardCard
            title="Pending Requests"
            value={loading ? '...' : pendingRequests}
            change="Awaiting review"
            icon={AssignmentLateOutlinedIcon}
            iconBg="rgba(212, 139, 40, 0.1)"
            iconColor="#D48B28"
          />
        </Grid>
      </Grid>

      {/* Charts Section: Original Adoption Trends & Species Breakdown */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: '#1B4332' }}
                >
                  Adoption & Rescue Dynamics ({currentYear})
                </Typography>

                <Typography
                  variant="body2"
                  sx={{ color: 'text.secondary', fontSize: '0.85rem' }}
                >
                  Monthly trend of animals sheltered vs happily adopted
                </Typography>
              </Box>

              <Chip
                label="Original Data"
                size="small"
                sx={{
                  backgroundColor: '#E8F5E9',
                  color: '#1B5E20',
                  fontWeight: 700,
                }}
              />
            </Box>

            <Box sx={{ width: '100%', height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={ADOPTION_TRENDS_DATA}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="colorAdopted"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#2D6A4F"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="95%"
                        stopColor="#2D6A4F"
                        stopOpacity={0}
                      />
                    </linearGradient>

                    <linearGradient
                      id="colorRescued"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#D48B28"
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="95%"
                        stopColor="#D48B28"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(27, 67, 50, 0.08)"
                  />

                  <XAxis
                    dataKey="month"
                    stroke="#55695D"
                    fontSize={12}
                    tickLine={false}
                  />

                  <YAxis
                    stroke="#55695D"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 10,
                      border: '1px solid rgba(27, 67, 50, 0.1)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                      fontFamily: 'inherit',
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      paddingTop: 12,
                      fontSize: '0.85rem',
                      fontWeight: 600,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="adopted"
                    name="Animals Adopted"
                    stroke="#2D6A4F"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorAdopted)"
                  />

                  <Area
                    type="monotone"
                    dataKey="rescued"
                    name="Animals Rescued"
                    stroke="#D48B28"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fillOpacity={1}
                    fill="url(#colorRescued)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>

        {/* Original Species Distribution Donut Chart */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card
            sx={{
              p: 3,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, color: '#1B4332', mb: 0.5 }}
              >
                Shelter Population
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.85rem',
                  mb: 1,
                }}
              >
                Resident distribution by species
              </Typography>
            </Box>

            <Box sx={{ width: '100%', height: 230 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={speciesDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {speciesDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 8,
                      border: '1px solid rgba(0,0,0,0.1)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Box>

            <Stack spacing={1} sx={{ mt: 1 }}>
              {speciesDistribution.map((item) => (
                <Box
                  key={item.name}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.85rem',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: item.color,
                      }}
                    />

                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, color: 'text.primary' }}
                    >
                      {item.name}
                    </Typography>
                  </Box>

                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, color: 'text.secondary' }}
                  >
                    {item.value} pets
                  </Typography>
                </Box>
              ))}

              {!loading && speciesDistribution.length === 0 && (
                <Typography
                  variant="body2"
                  sx={{ color: 'text.secondary', textAlign: 'center' }}
                >
                  No species data available.
                </Typography>
              )}
            </Stack>
          </Card>
        </Grid>
      </Grid>

      {/* Recently Added Animals Showcase */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2.5,
          }}
        >
          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, color: '#1B4332' }}
            >
              Recently Sheltered Animals
            </Typography>

            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', fontSize: '0.88rem' }}
            >
              Latest animals admitted to the shelter ready for adoption or
              fostering
            </Typography>
          </Box>

          <Button
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate('/animals')}
            sx={{ fontWeight: 700, color: '#2D6A4F' }}
          >
            Browse All Animals
          </Button>
        </Box>

        <Grid container spacing={3}>
          {loading ? (
            <Grid size={{ xs: 12 }}>
              <Typography sx={{ color: 'text.secondary' }}>
                Loading animals...
              </Typography>
            </Grid>
          ) : recentAnimals.length === 0 ? (
            <Grid size={{ xs: 12 }}>
              <Typography sx={{ color: 'text.secondary' }}>
                No animals have been added yet.
              </Typography>
            </Grid>
          ) : (
            recentAnimals.map((animal) => (
              <Grid key={animal.id} size={{ xs: 12, sm: 6, lg: 3 }}>
                <Card
                  sx={{
                    borderRadius: 3.5,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 28px rgba(27, 67, 50, 0.12)',
                    },
                  }}
                  onClick={() => navigate(`/animals/${animal.id}`)}
                >
                  <Box sx={{ position: 'relative', paddingTop: '65%' }}>
                    <Box
                      component="img"
                      src={getAnimalImage(animal)}
                      alt={animal.name}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />

                    <Box sx={{ position: 'absolute', top: 10, right: 10 }}>
                      <StatusChip
                        status={
                          animal.adoptionStatus ||
                          animal.status ||
                          'Available'
                        }
                      />
                    </Box>
                  </Box>

                  <CardContent
                    sx={{ p: 2, '&:last-child': { pb: 2 } }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 0.5,
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 700, color: '#1B4332' }}
                      >
                        {animal.name}
                      </Typography>

                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: '#40916C',
                          backgroundColor: '#E8F5E9',
                          px: 1,
                          py: 0.3,
                          borderRadius: 1.5,
                        }}
                      >
                        {animal.age || 'Age unknown'}
                      </Typography>
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{
                        color: 'text.secondary',
                        fontWeight: 500,
                        fontSize: '0.82rem',
                      }}
                    >
                      {animal.breed || getAnimalType(animal)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </Box>

      {/* Recent Adoption Requests Table */}
      <Card sx={{ p: 3, mb: 2 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2.5,
          }}
        >
          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, color: '#1B4332' }}
            >
              Recent Adoption Inquiries & Requests
            </Typography>

            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', fontSize: '0.88rem' }}
            >
              Applicants awaiting review and background checks
            </Typography>
          </Box>

          <Button
            variant="outlined"
            size="small"
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate('/adoption-requests')}
            sx={{
              color: '#2D6A4F',
              borderColor: 'rgba(45, 106, 79, 0.3)',
              fontWeight: 700,
            }}
          >
            View All Requests
          </Button>
        </Box>

        <TableContainer
          sx={{
            borderRadius: 2.5,
            border: '1px solid rgba(27, 67, 50, 0.08)',
          }}
        >
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Request ID</TableCell>
                <TableCell>Animal</TableCell>
                <TableCell>Applicant Name</TableCell>
                <TableCell>Contact Details</TableCell>
                <TableCell>Application Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    Loading adoption requests...
                  </TableCell>
                </TableRow>
              ) : recentRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    No adoption requests found.
                  </TableCell>
                </TableRow>
              ) : (
                recentRequests.map((req) => {
                  const relatedAnimal = getRequestAnimal(req, animals);

                  return (
                    <TableRow key={req.id}>
                      <TableCell
                        sx={{
                          fontWeight: 700,
                          color: '#1B4332',
                          fontSize: '0.85rem',
                        }}
                      >
                        {req.id}
                      </TableCell>

                      <TableCell>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                          }}
                        >
                          <Avatar
                            src={
                              req.animalImage ||
                              getAnimalImage(relatedAnimal || {})
                            }
                            alt={getAnimalName(req, animals)}
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                            }}
                          />

                          <Box>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700, color: '#1B4332' }}
                            >
                              {getAnimalName(req, animals)}
                            </Typography>

                            <Typography
                              variant="caption"
                              sx={{ color: 'text.secondary' }}
                            >
                              {req.animalType ||
                                relatedAnimal?.breed ||
                                getAnimalType(relatedAnimal || {})}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell sx={{ fontWeight: 600 }}>
                        {req.adopterName || req.applicantName || '—'}
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontSize: '0.85rem' }}
                        >
                          {req.adopterEmail || req.email || '—'}
                        </Typography>

                        <Typography
                          variant="caption"
                          sx={{ color: 'text.secondary' }}
                        >
                          {req.adopterPhone || req.phone || '—'}
                        </Typography>
                      </TableCell>

                      <TableCell
                        sx={{
                          fontSize: '0.85rem',
                          color: 'text.secondary',
                        }}
                      >
                        {formatDate(getRequestDate(req))}
                      </TableCell>

                      <TableCell>
                        <StatusChip status={req.status || 'Pending'} />
                      </TableCell>

                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="text"
                          startIcon={<VisibilityOutlinedIcon />}
                          onClick={() => navigate('/adoption-requests')}
                          sx={{
                            color: '#2D6A4F',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                          }}
                        >
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
