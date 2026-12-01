import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { RoleGuard } from '../auth/role.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import type { FixFlowRequest } from '../common/request.types.js';
import {
  AssignRequestDto,
  CreateRequestDto,
  ListRequestsDto,
  ReopenRequestDto,
  ResolveRequestDto,
  UpdateRequestDto,
} from './dto/request.dto.js';
import { RequestsService } from './requests.service.js';

@Controller('requests')
@UseGuards(AuthGuard, RoleGuard)
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Post()
  @Roles('REQUESTER')
  create(@Body() dto: CreateRequestDto, @Req() request: FixFlowRequest) {
    console.log(`CONTROLLER create request requestId=${request.requestId ?? 'none'}`);
    return this.requestsService.create(dto, request.user!);
  }

  @Get()
  list(@Query() dto: ListRequestsDto, @Req() request: FixFlowRequest) {
    return this.requestsService.list(dto, request.user!);
  }

  @Get(':id')
  details(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: FixFlowRequest,
  ) {
    return this.requestsService.details(id, request.user!);
  }

  @Patch(':id')
  @Roles('REQUESTER')
  @HttpCode(200)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRequestDto,
    @Req() request: FixFlowRequest,
  ) {
    return this.requestsService.update(id, dto, request.user!);
  }

  @Post(':id/cancel')
  @Roles('REQUESTER')
  @HttpCode(200)
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: FixFlowRequest,
  ) {
    return this.requestsService.cancel(id, request.user!);
  }

  @Post(':id/assign')
  @Roles('DISPATCHER')
  @HttpCode(200)
  assign(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignRequestDto,
    @Req() request: FixFlowRequest,
  ) {
    return this.requestsService.assign(id, dto, request.user!);
  }

  @Post(':id/start')
  @Roles('TECHNICIAN')
  @HttpCode(200)
  start(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: FixFlowRequest,
  ) {
    return this.requestsService.start(id, request.user!);
  }

  @Post(':id/resolve')
  @Roles('TECHNICIAN')
  @HttpCode(200)
  resolve(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResolveRequestDto,
    @Req() request: FixFlowRequest,
  ) {
    return this.requestsService.resolve(id, dto, request.user!);
  }

  @Post(':id/close')
  @Roles('REQUESTER')
  @HttpCode(200)
  close(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: FixFlowRequest,
  ) {
    return this.requestsService.close(id, request.user!);
  }

  @Post(':id/reopen')
  @Roles('REQUESTER')
  @HttpCode(200)
  reopen(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReopenRequestDto,
    @Req() request: FixFlowRequest,
  ) {
    return this.requestsService.reopen(id, dto, request.user!);
  }
}
