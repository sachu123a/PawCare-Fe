
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  Button,
  Stack,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MaleIcon from '@mui/icons-material/Male';
import FemaleIcon from '@mui/icons-material/Female';
import StatusChip from './StatusChip';

export default function AnimalCard({ animal }) {
  const navigate = useNavigate();

  const imageUrl =
    animal.image ||
    animal.imageUrl ||
    'https://placehold.co/600x400?text=Animal';

  return (
    <Card
      sx={{
        height: 470,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 4,
        overflow: 'hidden',
        border: '1px solid rgba(27, 67, 50, 0.08)',
        boxShadow: '0 4px 18px rgba(27, 67, 50, 0.05)',
        transition: 'all 0.25s ease-in-out',
        '&:hover': {
          transform: 'translateY(-5px)',
          boxShadow: '0 12px 28px rgba(27, 67, 50, 0.12)',
        },
      }}
    >
      {/* Image */}
      <Box
        sx={{
          position: 'relative',
          height: 200,
          minHeight: 200,
          overflow: 'hidden',
        }}
      >
        <CardMedia
          component="img"
          image={imageUrl}
          alt={animal.name || 'Animal'}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src =
              'https://placehold.co/600x400?text=Image+Not+Available';
          }}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />

        <Box sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}>
          <StatusChip status={animal.adoptionStatus} />
        </Box>

        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '40%',
            background:
              'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
          }}
        />

        <Box
          sx={{
            position: 'absolute',
            bottom: 10,
            left: 14,
            right: 10,
            color: '#FFFFFF',
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {animal.type || 'Animal'} • {animal.weight || 'Weight not specified'}
          </Typography>
        </Box>
      </Box>

      {/* Content */}
      <CardContent
        sx={{
          flexGrow: 1,
          p: 2.5,
          pb: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
      >
        {/* Name and gender */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
            mb: 0.5,
            minHeight: 36,
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              minWidth: 0,
            }}
          >
            {animal.name || 'Unnamed Animal'}
          </Typography>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              color: animal.gender === 'Male' ? '#0284C7' : '#E11D48',
              backgroundColor:
                animal.gender === 'Male' ? '#E0F2FE' : '#FFE4E6',
              px: 1,
              py: 0.25,
              borderRadius: 2,
            }}
          >
            {animal.gender === 'Male' ? (
              <MaleIcon sx={{ fontSize: 18 }} />
            ) : (
              <FemaleIcon sx={{ fontSize: 18 }} />
            )}

            <Typography variant="caption" sx={{ fontWeight: 700, ml: 0.2 }}>
              {animal.gender || 'Unknown'}
            </Typography>
          </Box>
        </Box>

        {/* Breed */}
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontWeight: 600,
            mb: 1.5,
            height: 20,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {animal.breed || 'Breed not specified'}
        </Typography>

        {/* Age and health */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            mb: 1.5,
            height: 30,
            alignItems: 'center',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#2D6A4F',
              backgroundColor: '#E8F5E9',
              px: 1.2,
              py: 0.4,
              borderRadius: 1.5,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Age: {animal.age || 'N/A'}
          </Box>

          <Box
            sx={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#52665B',
              backgroundColor: '#F3EFE6',
              px: 1.2,
              py: 0.4,
              borderRadius: 1.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              minWidth: 0,
            }}
          >
            {animal.healthCondition || 'Not specified'}
          </Box>
        </Stack>

        {/* Description */}
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontSize: '0.85rem',
            lineHeight: 1.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: 40,
          }}
        >
          {animal.description || 'No description available.'}
        </Typography>
      </CardContent>

      {/* Buttons always aligned at bottom */}
      <CardActions
        sx={{
          p: 2,
          pt: 1,
          gap: 1,
          mt: 'auto',
          alignItems: 'stretch',
        }}
      >
        <Button
          fullWidth
          variant="contained"
          size="small"
          startIcon={<VisibilityOutlinedIcon />}
          onClick={() => navigate(`/animals/${animal.id}`)}
          sx={{
            py: 0.8,
            fontSize: '0.82rem',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          View Details
        </Button>

        <Button
          variant="outlined"
          size="small"
          startIcon={<EditOutlinedIcon />}
          onClick={() => navigate(`/animals/edit/${animal.id}`)}
          sx={{
            py: 0.8,
            px: 1.8,
            minWidth: 'auto',
            color: '#2D6A4F',
            borderColor: 'rgba(45, 106, 79, 0.3)',
            fontSize: '0.82rem',
            fontWeight: 600,
            '&:hover': {
              borderColor: '#2D6A4F',
              backgroundColor: 'rgba(45, 106, 79, 0.05)',
            },
          }}
        >
          Edit
        </Button>
      </CardActions>
    </Card>
  );
}
