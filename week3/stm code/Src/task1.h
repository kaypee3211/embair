#include <stdint.h>



typedef struct {
	uint8_t * const buffer;
	int head;
	int tail;
	const int maxlen
} ringBuffer;

int add_to_buffer(ringBuffer *c, uint8_t data);
