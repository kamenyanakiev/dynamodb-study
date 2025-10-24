import { Injectable } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import 'dotenv/config';
import { dynamoDBBookClient } from '../aws-config/dynamoDBClient';
import { CreateBookDto, UpdateBookDto } from './book.dto';

const { TABLE_NAME } = process.env;

@Injectable()
export class BookService {
  async create(createBookDto: CreateBookDto) {
    const book = {
      id: uuid(),
      title: createBookDto.title,
      author: createBookDto.author,
      publicationYear: createBookDto.publicationYear,
      createdAt: String(Date.now()),
      updatedAt: String(Date.now()),
    };

    await dynamoDBBookClient()
      .put({
        TableName: TABLE_NAME,
        Item: { ...book },
      })
      .promise();

    return book;
  }

  async findAll() {
    const results = await dynamoDBBookClient()
      .scan({
        TableName: TABLE_NAME,
      })
      .promise();

    return results.Items;
  }

  async findOne(id: string) {
    const result = await dynamoDBBookClient()
      .get({
        TableName: TABLE_NAME,
        Key: { id },
      })
      .promise();

    return result.Item;
  }

  async update(id: string, updateBookDto: UpdateBookDto) {
    const updateExpressionParts: string[] = [];
    const expressionAttributeValues: Record<string, string | number> = {};
    const expressionAttributeNames: Record<string, string> = {};

    if (updateBookDto.title !== undefined) {
      updateExpressionParts.push('#title = :title');
      expressionAttributeNames['#title'] = 'title';
      expressionAttributeValues[':title'] = updateBookDto.title;
    }

    if (updateBookDto.author !== undefined) {
      updateExpressionParts.push('author = :author');
      expressionAttributeValues[':author'] = updateBookDto.author;
    }

    if (updateBookDto.publicationYear !== undefined) {
      updateExpressionParts.push('publicationYear = :publicationYear');
      expressionAttributeValues[':publicationYear'] =
        updateBookDto.publicationYear;
    }

    updateExpressionParts.push('updatedAt = :updatedAt');
    expressionAttributeValues[':updatedAt'] = String(Date.now());

    const params: AWS.DynamoDB.DocumentClient.UpdateItemInput = {
      TableName: TABLE_NAME,
      Key: { id },
      UpdateExpression: 'set ' + updateExpressionParts.join(', '), // e.g., "set #title = :title, updatedAt = :updatedAt"
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW',
    };

    if (Object.keys(expressionAttributeNames).length > 0) {
      params.ExpressionAttributeNames = expressionAttributeNames;
    }

    const updated = await dynamoDBBookClient().update(params).promise();

    return updated.Attributes;
  }

  async remove(id: string) {
    return await dynamoDBBookClient()
      .delete({
        TableName: TABLE_NAME,
        Key: { id },
      })
      .promise();
  }
}
