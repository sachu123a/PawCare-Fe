
import React, { useEffect, useState } from "react";
import { Box, Typography, Grid } from "@mui/material";
import { getAnimals } from "../services/AnimalApi";
import AnimalCard from "../components/AnimalCard";

function Animals() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        const response = await getAnimals();
        setAnimals(response.data);
      } catch (error) {
        console.error("Error fetching animals:", error);
        setError(
          "Unable to load animals. Please check whether the server is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnimals();
  }, []);

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Loading animals...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Animals
      </Typography>

      {animals.length === 0 ? (
        <Typography color="text.secondary">
          No animals registered yet.
        </Typography>
      ) : (
        <Grid container spacing={3} alignItems="stretch">
          {animals.map((animal) => (
            <Grid
              key={animal.id}
              size={{ xs: 12, sm: 6, md: 4 }}
              sx={{ display: "flex" }}
            >
              <AnimalCard animal={animal} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default Animals;
