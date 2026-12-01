import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { RoleGuard } from '../auth/role.guard.js';
import type { FixFlowRequest } from '../common/request.types.js';
import { FeedbackDto } from './dto/feedback.dto.js';
import { ReportsService } from './reports.service.js';

@Controller()
@UseGuards(AuthGuard, RoleGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('requests/:id/feedback')
  @HttpCode(201)
  submitFeedback(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: FeedbackDto,
    @Req() request: FixFlowRequest,
  ) {
    return this.reportsService.submitFeedback(id, dto, request.user!);
  }

  @Get('dashboard')
  dashboard(@Req() request: FixFlowRequest) {
    return this.reportsService.dashboard(request.user!);
  }
}
