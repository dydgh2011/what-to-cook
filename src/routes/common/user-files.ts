import { NotFoundException } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';

const USER_FILES = join(__dirname, '../../../', 'user_files');

// Express refuses names that lead outside root, such as "../package.json".
export function sendUserFile(res: Response, filename: unknown): void {
  const notFound = new NotFoundException({
    statusCode: 404,
    message: 'File not found',
  });
  if (typeof filename !== 'string' || !filename) throw notFound;

  res.sendFile(filename, { root: USER_FILES }, (error) => {
    if (error && !res.headersSent) {
      res.status(404).json(notFound.getResponse());
    }
  });
}
