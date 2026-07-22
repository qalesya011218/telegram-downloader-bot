const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');
const logger = require('../logger');

function convertToMp3(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    logger.info(`FFmpeg converting to MP3: ${inputPath}`);
    ffmpeg(inputPath)
      .audioCodec('libmp3lame')
      .audioBitrate(192)
      .outputOptions('-map_metadata', '-1')
      .on('end', () => {
        logger.info(`FFmpeg conversion done: ${outputPath}`);
        resolve(outputPath);
      })
      .on('error', (err) => {
        reject(new Error(`FFmpeg error: ${err.message}`));
      })
      .save(outputPath);
  });
}

function convertToMp3WithBitrate(inputPath, outputPath, bitrate) {
  return new Promise((resolve, reject) => {
    logger.info(`FFmpeg converting to MP3 (${bitrate}kbps): ${inputPath}`);
    ffmpeg(inputPath)
      .audioCodec('libmp3lame')
      .audioBitrate(bitrate)
      .outputOptions('-map_metadata', '-1')
      .on('end', () => {
        logger.info(`FFmpeg conversion done: ${outputPath}`);
        resolve(outputPath);
      })
      .on('error', (err) => {
        reject(new Error(`FFmpeg error: ${err.message}`));
      })
      .save(outputPath);
  });
}

function getMetadata(inputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(inputPath, (err, metadata) => {
      if (err) {
        reject(new Error(`FFprobe error: ${err.message}`));
        return;
      }
      resolve({
        duration: metadata.format.duration,
        size: metadata.format.size,
        bitrate: metadata.format.bit_rate,
        streams: metadata.streams.map(s => ({
          codec: s.codec_name,
          type: s.codec_type,
          width: s.width,
          height: s.height,
        })),
      });
    });
  });
}

module.exports = { convertToMp3, convertToMp3WithBitrate, getMetadata };
