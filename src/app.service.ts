import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class AppService {
  async getHomePage(): Promise<string> {
    try {
      const response = await fetch('http://localhost:5173/');

      if (!response.ok) {
        throw new Error('Failed to load Vite index page');
      }

      return await response.text();
    } catch (error) {
      throw new HttpException(
        'Unable to load frontend home page',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
