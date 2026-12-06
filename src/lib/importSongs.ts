
import { songs } from '../data/songs';
import { songClassifications } from '../data/songCollections';
import { supabase } from './supabase';

const SOURCE_NAME = 'Natyam curated seed library';

// 1. Verify that the current user has admin access.
export async function checkAdminAccess() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  const session = data.session;

  if (!session) {
    return {
      isAdmin: false,
      message: 'No active login session. Please log in.',
    };
  }

  const role = session.user.app_metadata?.role;

  if (role !== 'admin') {
    return {
      isAdmin: false,
      message: `Your account role is "${role ?? 'not set'}", not admin.`,
    };
  }

  // Verify that the database permits admin access.
  const { error: accessError } = await supabase
    .from('import_batches')
    .select('id')
    .limit(1);

  if (accessError) {
    return {
      isAdmin: false,
      message: `Admin access check failed: ${accessError.message}`,
    };
  }

  return {
    isAdmin: true,
    message: 'Admin access verified successfully!',
  };
}

// 2. Import songs into the review queue.
export async function importSongs() {
  // Check admin access before performing any write operation.
  const adminCheck = await checkAdminAccess();

  if (!adminCheck.isAdmin) {
    throw new Error(adminCheck.message);
  }

  // Check existing songs to avoid duplicates.
  const { data: existingSongs, error: songsError } = await supabase
    .from('songs')
    .select('slug');

  if (songsError) {
    throw new Error(
      `Could not check existing songs: ${songsError.message}`
    );
  }

  // Check songs already present in the import queue.
  const { data: existingImports, error: importsError } = await supabase
    .from('song_imports')
    .select('proposed_song');

  if (importsError) {
    throw new Error(
      `Could not check existing imports: ${importsError.message}`
    );
  }

  const existingSlugs = new Set<string>();

  existingSongs?.forEach((song) => {
    if (song.slug) {
      existingSlugs.add(song.slug);
    }
  });

  existingImports?.forEach((item) => {
    const proposedSong = item.proposed_song as { slug?: string } | null;

    if (proposedSong?.slug) {
      existingSlugs.add(proposedSong.slug);
    }
  });

  // Keep only songs that have not already been imported.
  const newSongs = songs.filter(
    (song) => !existingSlugs.has(song.id)
  );

  if (newSongs.length === 0) {
    return {
      imported: 0,
      skipped: songs.length,
      message: 'All songs are already present. No duplicates imported.',
    };
  }

  // Validate classifications before creating the batch.
  const importRows = newSongs.map((song) => {
    const classification = songClassifications[song.id];

    if (!classification) {
      throw new Error(`Missing classification for ${song.title}`);
    }

    return {
      source_name: SOURCE_NAME,
      source_url: null,
      import_status: 'pending',
      proposed_song: {
        slug: song.id,
        title: song.title,
        composer_name: song.composer,
        composer_era: song.composerEra,
        raga: song.raga,
        tala: song.tala,
        language: song.language,
        collection: classification.collection,
        repertoire_type: classification.repertoireType,
        category: song.category,
        deity: song.deity,
        rasa: song.rasa,
        form: song.form,
        summary: song.summary,
        dance_notes: song.danceNotes,
        sections: song.sections,
        source_name: SOURCE_NAME,
        source_url: null,
        verified: false,
      },
    };
  });

  // Create an import batch.
  const { data: batch, error: batchError } = await supabase
    .from('import_batches')
    .insert({
      source_name: SOURCE_NAME,
      total_found: songs.length,
      total_imported: 0,
      total_rejected: 0,
      batch_status: 'processing',
    })
    .select('id')
    .single();

  if (batchError || !batch) {
    throw new Error(
      `Could not create import batch: ${
        batchError?.message ?? 'Unknown error'
      }`
    );
  }

  try {
    // Attach the batch ID to every song and insert into the review queue.
    const rowsWithBatchId = importRows.map((row) => ({
      ...row,
      batch_id: batch.id,
    }));

    const { error: insertError } = await supabase
      .from('song_imports')
      .insert(rowsWithBatchId);

    if (insertError) {
      throw new Error(insertError.message);
    }

    // Mark the batch as completed.
    const { error: updateError } = await supabase
      .from('import_batches')
      .update({
        total_imported: newSongs.length,
        batch_status: 'completed',
      })
      .eq('id', batch.id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return {
      imported: newSongs.length,
      skipped: songs.length - newSongs.length,
      batchId: batch.id,
      message: 'Songs successfully added to the review queue!',
    };
  } catch (error) {
    // Mark the batch as failed if an operation fails.
    await supabase
      .from('import_batches')
      .update({
        batch_status: 'failed',
      })
      .eq('id', batch.id);

    throw error;
  }
}
