import { Kafka } from 'kafkajs';
import log4js from 'log4js';

const logger = log4js.getLogger();
logger.level = 'info';

const brokers = (process.env.KAFKA_BROKERS || 'kafka:9092').split(',');
const topic = process.env.KAFKA_TOPIC || 'tidb-cdc';

const kafka = new Kafka({ brokers });
const consumer = kafka.consumer({ groupId: 'cdc-consumer' });

(async () => {
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning: true });
  logger.info({ message: `CDC consumer subscribed to ${topic}` });
  await consumer.run({
    eachMessage: async ({ message }) => {
      logger.info({ timestamp: new Date().toISOString(), action: 'db_change', raw: message.value?.toString() });
    }
  });
})();
