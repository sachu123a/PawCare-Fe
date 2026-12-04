
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Typography,
  Button,
  Grid,
  Stack,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Paper,
} from '@mui/material';

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AssignmentLateOutlinedIcon from '@mui/icons-material/AssignmentLateOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import CloseIcon from '@mui/icons-material/Close';
import PetsIcon from '@mui/icons-material/Pets';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';

import PageHeader from '../components/PageHeader';
import StatusChip from '../components/StatusChip';

import {
  getAnimals,
  getAdoptionRequests,
  addAdoptionRequest,
  updateAdoptionRequest,
  getAdopters,
  addAdopter,
} from '../services/AnimalApi';

export default function AdoptionRequests() {
  const location = useLocation();
  const navigate = useNavigate();

  const preselectedAnimal = location.state?.selectedAnimal || null;

  const [requestsList, setRequestsList] = useState([]);
  const [animalsList, setAnimalsList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingDecision, setSavingDecision] = useState(false);

  const [showForm, setShowForm] = useState(Boolean(preselectedAnimal));

  const [formData, setFormData] = useState({
    adopterName: '',
    email: '',
    phone: '',
    animalId: preselectedAnimal
      ? String(preselectedAnimal.id)
      : '',
    notes: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedDecision, setSelectedDecision] = useState('');
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const [animalsResponse, requestsResponse] =
          await Promise.all([
            getAnimals(),
            getAdoptionRequests(),
          ]);

        setAnimalsList(animalsResponse.data || []);
        setRequestsList(requestsResponse.data || []);
      } catch (error) {
        console.error('Error loading data:', error);

        setFormErrors({
          load:
            'Unable to load data. Please check that JSON Server is running on port 3000.',
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (preselectedAnimal) {
      setShowForm(true);

      setFormData((prev) => ({
        ...prev,
        animalId: String(preselectedAnimal.id),
      }));
    }
  }, [preselectedAnimal]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormErrors((prev) => ({
      ...prev,
      [name]: '',
      submit: '',
    }));
  };

  const handleViewRequest = (request) => {
    setSelectedRequest(request);
    setSelectedDecision('');
    setOpenDialog(true);
  };

  const handleDecisionClick = (decision) => {
    setSelectedDecision(decision);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedRequest(null);
    setSelectedDecision('');
  };


  const handleSubmit = async (event) => {
    event.preventDefault();

    const animal = animalsList.find(
      (item) => String(item.id) === String(formData.animalId)
    );

    const newRequest = {
      adopterName: formData.adopterName,
      adopterEmail: formData.email,
      adopterPhone: formData.phone,
      animalId: animal?.id || formData.animalId,
      animalName: animal?.name || '',
      animalType: animal?.type || animal?.breed || 'Animal',
      animalImage: animal?.image || animal?.imageUrl || '',
      requestDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
      reason: formData.notes,
    };

    try {
      setSubmitting(true);
      setFormErrors({});
      setSuccessMessage('');

      const response = await addAdoptionRequest(newRequest);

      setRequestsList((prev) => [response.data, ...prev]);

      setFormData({
        adopterName: '',
        email: '',
        phone: '',
        animalId: '',
        notes: '',
      });

      setShowForm(false);
      setSuccessMessage(
        'Adoption application submitted successfully!'
      );
    } catch (error) {
      console.error(
        'Error submitting adoption request:',
        error
      );

      setFormErrors({
        submit:
          'Failed to submit the application. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const totalCount = requestsList.length;

  const pendingCount = requestsList.filter(
    (request) => request.status === 'Pending'
  ).length;

  const approvedCount = requestsList.filter(
    (request) => request.status === 'Approved'
  ).length;

  const rejectedCount = requestsList.filter(
    (request) => request.status === 'Rejected'
  ).length;


  const handleDecisionSubmit = async () => {
    if (!selectedRequest || !selectedDecision) return;

    if (selectedRequest.status !== 'Pending') {
      setSuccessMessage(
        'This request has already been processed.'
      );
      handleCloseDialog();
      return;
    }

    try {
      setSavingDecision(true);
      setFormErrors((prev) => ({
        ...prev,
        submit: '',
      }));

      
      if (selectedDecision === 'Approved') {
        const adoptersResponse = await getAdopters();
        const adopters = adoptersResponse.data || [];

        const alreadyAdded = adopters.some(
          (adopter) =>
            String(adopter.sourceRequestId) ===
            String(selectedRequest.id)
        );

        if (!alreadyAdded) {
          await addAdopter({
            sourceRequestId: selectedRequest.id,
            name: selectedRequest.adopterName,
            email: selectedRequest.adopterEmail,
            phone: selectedRequest.adopterPhone,
            avatar: '',
            registeredDate: selectedRequest.requestDate,
            location: 'Not provided',
            housingType: 'Not provided',
            preferredAnimal: selectedRequest.animalName,
            experience: 'Not provided',
            status: 'Approved',
          });
        }
      }

      const response = await updateAdoptionRequest(
        selectedRequest.id,
        { status: selectedDecision }
      );

      setRequestsList((prev) =>
        prev.map((request) =>
          String(request.id) === String(selectedRequest.id)
            ? { ...request, ...response.data }
            : request
        )
      );

      setSuccessMessage(
        selectedDecision === 'Approved'
          ? 'Application approved and applicant added to Adopters!'
          : 'Adoption application rejected.'
      );

      handleCloseDialog();
    } catch (error) {
      console.error(
        'Error processing adoption decision:',
        error
      );

      setFormErrors((prev) => ({
        ...prev,
        submit:
          'Unable to save the decision. Please try again.',
      }));
    } finally {
      setSavingDecision(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Adoption Requests"
        subtitle="Review adoption applications, schedule applicant interviews, and track home placement workflows."
        badge={`${totalCount} Total Requests`}
        action={
          <Button
            variant="contained"
            size="large"
            startIcon={
              showForm ? (
                <CloseIcon />
              ) : (
                <AddCircleOutlineOutlinedIcon />
              )
            }
            onClick={() => {
              setShowForm(!showForm);
              setSuccessMessage('');
              setFormErrors({});
            }}
            sx={{
              fontWeight: 700,
              fontSize: '0.92rem',
              py: 1.2,
              px: 3,
            }}
          >
            {showForm ? 'Close Form' : 'New Adoption Request'}
          </Button>
        }
      />

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 2.5,
              borderLeft: '5px solid #1B4332',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Total Requests
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#1B4332', mt: 0.5 }}>
                {totalCount}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                All recorded applications
              </Typography>
            </Box>
            <Avatar sx={{ bgcolor: 'rgba(27, 67, 50, 0.1)', color: '#1B4332', width: 48, height: 48 }}>
              <AssignmentOutlinedIcon />
            </Avatar>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 2.5,
              borderLeft: '5px solid #D48B28',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Pending
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#D48B28', mt: 0.5 }}>
                {pendingCount}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Awaiting home checks
              </Typography>
            </Box>
            <Avatar sx={{ bgcolor: 'rgba(212, 139, 40, 0.1)', color: '#D48B28', width: 48, height: 48 }}>
              <AssignmentLateOutlinedIcon />
            </Avatar>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 2.5,
              borderLeft: '5px solid #1B5E20',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Approved
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#1B5E20', mt: 0.5 }}>
                {approvedCount}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Contract stage
              </Typography>
            </Box>
            <Avatar sx={{ bgcolor: 'rgba(27, 94, 32, 0.1)', color: '#1B5E20', width: 48, height: 48 }}>
              <CheckCircleOutlinedIcon />
            </Avatar>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 2.5,
              borderLeft: '5px solid #B91C1C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Rejected
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#B91C1C', mt: 0.5 }}>
                {rejectedCount}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Non-eligible criteria
              </Typography>
            </Box>
            <Avatar sx={{ bgcolor: 'rgba(185, 28, 28, 0.1)', color: '#B91C1C', width: 48, height: 48 }}>
              <CancelOutlinedIcon />
            </Avatar>
          </Card>
        </Grid>
      </Grid>

      {/* Error Notifications */}
      {formErrors.load && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 3 }}
          onClose={() =>
            setFormErrors((prev) => ({ ...prev, load: '' }))
          }
        >
          {formErrors.load}
        </Alert>
      )}

      {formErrors.submit && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 3 }}
          onClose={() =>
            setFormErrors((prev) => ({ ...prev, submit: '' }))
          }
        >
          {formErrors.submit}
        </Alert>
      )}

      {/* Success Notification */}
      {successMessage && (
        <Alert
          severity="success"
          onClose={() => setSuccessMessage('')}
          sx={{
            mb: 3,
            borderRadius: 3,
            backgroundColor: '#E8F5E9',
            color: '#1B5E20',
            fontWeight: 600,
            border: '1px solid #A5D6A7',
          }}
        >
          {successMessage}
        </Alert>
      )}

      {/* Preselected Animal Notice */}
      {preselectedAnimal && (
        <Alert
          severity="info"
          icon={<PetsIcon sx={{ color: '#1B4332' }} />}
          sx={{
            mb: 3,
            borderRadius: 3,
            backgroundColor: '#F0FDF4',
            color: '#166534',
            border: '1px solid #BBF7D0',
          }}
        >
          Creating an adoption application for{' '}
          <strong>{preselectedAnimal.name}</strong> (
          {preselectedAnimal.breed})! The animal has been pre-selected in
          the form below.
        </Alert>
      )}

      {/* Adoption Request Form */}
      {showForm && (
        <Card
          sx={{
            p: { xs: 2.5, sm: 3.5 },
            mb: 4,
            border: '1px solid rgba(27, 67, 50, 0.15)',
            boxShadow: '0 8px 24px rgba(27, 67, 50, 0.08)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <PetsIcon sx={{ color: '#1B4332' }} />
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B4332' }}>
                Submit New Adoption Application
              </Typography>
            </Box>
            <IconButton size="small" onClick={() => setShowForm(false)} sx={{ color: 'text.secondary' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            Fill in the applicant details to log an adoption request. All submissions are saved to the database.
          </Typography>

          <Divider sx={{ mb: 3 }} />

          <Box component="form" noValidate onSubmit={handleSubmit}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  id="adopterName"
                  name="adopterName"
                  label="Adopter Name"
                  placeholder="e.g. Eleanor Vance"
                  value={formData.adopterName}
                  onChange={handleChange}
                  error={Boolean(formErrors.adopterName)}
                  helperText={formErrors.adopterName}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  id="email"
                  name="email"
                  type="email"
                  label="Email Address"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  error={Boolean(formErrors.email)}
                  helperText={formErrors.email}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  id="phone"
                  name="phone"
                  label="Phone Number"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange}
                  error={Boolean(formErrors.phone)}
                  helperText={formErrors.phone}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <FormControl
                  fullWidth
                  error={Boolean(formErrors.animalId)}
                >
                  <InputLabel id="select-animal-label">
                    Selected Animal
                  </InputLabel>
                  <Select
                    labelId="select-animal-label"
                    id="animalId"
                    name="animalId"
                    value={formData.animalId}
                    onChange={handleChange}
                    label="Selected Animal"
                  >
                    {animalsList.map((animal) => (
                      <MenuItem
                        key={animal.id}
                        value={String(animal.id)}
                      >
                        {animal.name} ({animal.breed || animal.type} - {animal.type})
                      </MenuItem>
                    ))}
                  </Select>
                  {formErrors.animalId && (
                    <FormHelperText>
                      {formErrors.animalId}
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  id="notes"
                  name="notes"
                  label="Application Notes / Housing & Family Environment (Optional)"
                  placeholder="Mention yard size, other pets at home, schedule, and experience with this breed..."
                  value={formData.notes}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={() => {
                  setShowForm(false);
                  setFormErrors({});
                }}
                sx={{
                  color: '#687E71',
                  borderColor: 'rgba(27, 67, 50, 0.2)',
                  fontWeight: 600,
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SendOutlinedIcon />}
                disabled={submitting}
                sx={{ fontWeight: 700, px: 3 }}
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </Box>
          </Box>
        </Card>
      )}

      {/* Adoption Application Records Table */}
      <Card sx={{ p: 3 }}>
        <Box sx={{ mb: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B4332' }}>
              Adoption Application Records
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.88rem' }}>
              All submitted adoption requests with contact and status details
            </Typography>
          </Box>
        </Box>

        <TableContainer sx={{ borderRadius: 3, border: '1px solid rgba(27, 67, 50, 0.08)' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Request ID</TableCell>
                <TableCell>Adopter Name</TableCell>
                <TableCell>Animal Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Request Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    Loading adoption requests...
                  </TableCell>
                </TableRow>
              ) : requestsList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    No adoption requests found.
                  </TableCell>
                </TableRow>
              ) : (
                requestsList.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell sx={{ fontWeight: 800, color: '#1B4332', fontSize: '0.85rem' }}>
                      {request.id}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {request.adopterName}
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          src={request.animalImage}
                          alt={request.animalName}
                          sx={{ width: 40, height: 40, borderRadius: 2 }}
                        />
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              color: '#1B4332',
                              cursor: 'pointer',
                              '&:hover': { textDecoration: 'underline' },
                            }}
                            onClick={() => navigate(`/animals/${request.animalId}`)}
                          >
                            {request.animalName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                            {request.animalType}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ fontSize: '0.85rem' }}>
                      {request.adopterEmail}
                    </TableCell>

                    <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
                      {request.adopterPhone}
                    </TableCell>

                    <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                      {request.requestDate}
                    </TableCell>

                    <TableCell>
                      <StatusChip status={request.status} />
                    </TableCell>

                    <TableCell align="center">
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<VisibilityOutlinedIcon />}
                        onClick={() => handleViewRequest(request)}
                        sx={{
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          py: 0.6,
                          px: 1.8,
                          backgroundColor: '#1B4332',
                          '&:hover': { backgroundColor: '#2D6A4F' },
                        }}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Request Details Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            p: 1,
            border: '1px solid rgba(27, 67, 50, 0.1)',
            boxShadow: '0 20px 40px rgba(27, 67, 50, 0.15)',
          },
        }}
      >
        {selectedRequest && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B4332' }}>
                  Application Details
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  Record: {selectedRequest.id}
                </Typography>
              </Box>
              <IconButton size="small" onClick={handleCloseDialog} sx={{ color: 'text.secondary' }}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ py: 2.5 }}>
              <Stack spacing={2.5}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    backgroundColor: '#FAF8F5',
                    border: '1px solid rgba(27, 67, 50, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar
                      src={selectedRequest.animalImage}
                      alt={selectedRequest.animalName}
                      sx={{ width: 56, height: 56, borderRadius: 2.5 }}
                    />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', fontWeight: 700 }}>
                        Requested Pet
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#1B4332', lineHeight: 1.2 }}>
                        {selectedRequest.animalName}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {selectedRequest.animalType}
                      </Typography>
                    </Box>
                  </Box>
                  <StatusChip status={selectedRequest.status} size="medium" />
                </Paper>

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1B4332', mb: 1.5 }}>
                    Adopter Contact & Profile
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonOutlinedIcon sx={{ color: '#2D6A4F', fontSize: 20 }} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Full Name
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {selectedRequest.adopterName}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarMonthOutlinedIcon sx={{ color: '#2D6A4F', fontSize: 20 }} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Application Date
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {selectedRequest.requestDate}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EmailOutlinedIcon sx={{ color: '#2D6A4F', fontSize: 20 }} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Email Address
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {selectedRequest.adopterEmail}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PhoneOutlinedIcon sx={{ color: '#2D6A4F', fontSize: 20 }} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Phone Number
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {selectedRequest.adopterPhone}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1B4332', mb: 1 }}>
                    Application Reason & Housing Notes:
                  </Typography>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2.5,
                      backgroundColor: '#F7F5F0',
                      border: '1px solid rgba(27, 67, 50, 0.08)',
                    }}
                  >
                    <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.6 }}>
                      {selectedRequest.reason || 'No notes provided.'}
                    </Typography>
                  </Paper>
                </Box>

                {selectedRequest.status === 'Pending' && (
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1B4332', mb: 1 }}>
                      Review Decision
                    </Typography>

                    <Stack direction="row" spacing={1.5}>
                      <Button
                        fullWidth
                        variant={selectedDecision === 'Approved' ? 'contained' : 'outlined'}
                        color="success"
                        onClick={() => handleDecisionClick('Approved')}
                        disabled={savingDecision}
                      >
                        Approve
                      </Button>

                      <Button
                        fullWidth
                        variant={selectedDecision === 'Rejected' ? 'contained' : 'outlined'}
                        color="error"
                        onClick={() => handleDecisionClick('Rejected')}
                        disabled={savingDecision}
                      >
                        Reject
                      </Button>
                    </Stack>

                    {selectedDecision && (
                      <Alert
                        severity={selectedDecision === 'Approved' ? 'success' : 'warning'}
                        sx={{ mt: 1.5 }}
                      >
                        You selected: {selectedDecision}. Click Submit Decision to confirm.
                      </Alert>
                    )}
                  </Box>
                )}
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2, pt: 1, gap: 1, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                onClick={() => navigate(`/animals/${selectedRequest.animalId}`)}
                sx={{
                  color: '#2D6A4F',
                  borderColor: 'rgba(45, 106, 79, 0.3)',
                  fontWeight: 700,
                }}
              >
                View Animal Profile
              </Button>

              {selectedRequest.status === 'Pending' && (
                <Button
                  variant="contained"
                  onClick={handleDecisionSubmit}
                  disabled={!selectedDecision || savingDecision}
                  sx={{ fontWeight: 700 }}
                >
                  {savingDecision ? 'Saving...' : 'Submit Decision'}
                </Button>
              )}

              <Button
                variant="contained"
                onClick={handleCloseDialog}
                sx={{ fontWeight: 700, px: 3 }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
