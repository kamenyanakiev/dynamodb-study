import * as AWS from 'aws-sdk';
import { DocumentClient } from 'aws-sdk/clients/dynamodb';

const { BOOK_ENDPOINT_URL, BOOK_TABLE_NAME, REGION } = process.env;

export const dynamoDBBookClient = (): DocumentClient => {
  return new AWS.DynamoDB.DocumentClient({
    region: REGION,
    endpoint: BOOK_ENDPOINT_URL,
    params: { TableName: BOOK_TABLE_NAME },
  });
};
